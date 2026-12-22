#!/usr/bin/env python3
"""Galata meydanındaki insanlar: MakeHuman gövdesinden 12 giyimli kişi.
    python galata_insan.py MAKEHUMAN_DATA CIKTI [kisi,..] [doku=512] [ornek=48]
MAKEHUMAN_DATA: github.com/makehumancommunity/makehuman deposunun makehuman/data klasörü (gövde, biçim hedefleri ve kemik ağırlıkları CC0; LICENSE.ASSETS.md).
Kıyafet, saç, başörtüsü, ayakkabı, yüz boyası ve ışık burada üretilir. Kişiler hayalîdir, gerçek kimseye benzetilmemiştir.
Çıktı: k<i>.bin (3 ayrıntı düzeyi, kemikli; biçim: src/app/games/galata/insan/model.ts) ve k<i>.png (512, renk çarpanı + pişirilmiş yumuşak gölge)."""
import json, os, struct, sys
from math import cos, pi, sin
import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

MH, OUT = sys.argv[1], sys.argv[2]
DOKU = int(sys.argv[4]) if len(sys.argv) > 4 else 512
ORNEK = int(sys.argv[5]) if len(sys.argv) > 5 else 48
os.makedirs(OUT, exist_ok=True)

# ---- parça türleri (model.ts PARCA ile aynı): renk örnekten gelir
TEN, SAC, UST, ALT, AYAK, SABIT, AKSAN, TELEFON, CANTA = range(9)
KEMIK = ['kalca', 'bel', 'gogus', 'boyun', 'bas', 'omuzL', 'omuzR', 'ustkolL', 'ustkolR', 'altkolL', 'altkolR', 'elL', 'elR', 'uylukL', 'uylukR', 'baldirL', 'baldirR', 'ayakL', 'ayakR', 'parmakL', 'parmakR']
ANA = [-1, 0, 1, 2, 3, 2, 2, 5, 6, 7, 8, 9, 10, 0, 0, 13, 14, 15, 16, 17, 18]
BASI = ['root', 'spine04', 'spine02', 'neck01', 'head', 'clavicle.L', 'clavicle.R', 'upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R', 'wrist.L', 'wrist.R', 'upperleg01.L', 'upperleg01.R', 'lowerleg01.L', 'lowerleg01.R', 'foot.L', 'foot.R', 'toe2-1.L', 'toe2-1.R']
KISALT = {'root': 0, 'pelvis': 0, 'spine05': 0, 'spine04': 1, 'spine03': 1, 'spine02': 2, 'spine01': 2, 'breast': 2, 'neck01': 3, 'neck02': 3, 'neck03': 3, 'clavicle': 5, 'shoulder01': 5, 'upperarm01': 7, 'upperarm02': 7, 'lowerarm01': 9, 'lowerarm02': 9, 'wrist': 11, 'metacarpal': 11, 'finger': 11, 'upperleg01': 13, 'upperleg02': 13, 'lowerleg01': 15, 'lowerleg02': 15, 'foot': 17, 'toe': 19}

# ---- MakeHuman verisi
V0, UVG, GRUP = [], [], {}
g = None
for l in open(f'{MH}/3dobjs/base.obj'):
    if l.startswith('v '): V0.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = GRUP.setdefault(l.split()[1], [])
    elif l.startswith('f '): g.append([int(t.split('/')[0]) - 1 for t in l.split()[1:]])
V0 = np.array(V0); NV = len(V0)
def hedef(yol):
    d = np.zeros((NV, 3))
    for l in open(f'{MH}/targets/{yol}.target'):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#': d[int(p[0])] += [float(x) for x in p[1:]]
    return d
RIG = json.load(open(f'{MH}/rigs/default.mhskel')); AGIR = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
def kisa(ad):
    kok = ad.split('.')[0]; k = next((v for n, v in KISALT.items() if kok == n or (n in ('metacarpal', 'finger', 'toe') and kok.startswith(n))), 4)
    return k + 1 if ad.endswith('.R') and k >= 5 else k
W0 = np.zeros((NV, len(KEMIK)))
for ad, L in AGIR.items():
    L = np.array(L); W0[L[:, 0].astype(int), kisa(ad)] += L[:, 1]
W0 /= np.maximum(W0.sum(1, keepdims=True), 1e-9); BASKIN = W0.argmax(1)
DUDAK = np.linalg.norm(hedef('mouth/mouth-upperlip-volume-incr') + hedef('mouth/mouth-lowerlip-volume-incr'), axis=1); DUDAK /= DUDAK.max()
GOVDE, TAYT, ETEK = (GRUP[k] for k in ('body', 'helper-tights', 'helper-skirt'))
def kaynat(F):
    """Üst üste binen ama ayrı duran köşeleri birleştirir (kabuk bel çizgisinde iki parçadır)"""
    idx = np.unique(np.concatenate(F)); yer = {}; es = {int(i): yer.setdefault(tuple(np.round(V0[i], 3)), int(i)) for i in idx}; return [list(dict.fromkeys(es[i] for i in f)) for f in F if len({es[i] for i in f}) > 2]
TAYT = kaynat(TAYT); ETEK = kaynat(ETEK)
GOZ = [np.unique(GRUP[f'helper-{s}-eye']) for s in 'lr']
KIRPIK = np.unique(np.concatenate([np.concatenate(GRUP[f'helper-{s}-eyelashes-{n}']) for s in 'lr' for n in (1, 2)]))

# ---- kişiler: s cinsiyet, yas {genç/yaşlı/çocuk}, kilo -1..1, kas -1..1, boy metre
K = [
    dict(s='male', yas={'young': 1}, kilo=-.2, kas=.2, boy=1.8, ust='tisort', alt='kot', sac='kisa', yuz={'head/head-oval': .6}),
    dict(s='male', yas={'young': .55, 'old': .45}, kilo=.75, kas=.1, boy=1.72, ust='gomlek', alt='kumas', sac='seyrek', biyik=1, yuz={'head/head-round': .8, 'nose/nose-hump-incr': .6}),
    dict(s='female', yas={'young': 1}, kilo=-.3, kas=-.1, boy=1.68, ust='bluz', alt='kot', sac='uzun', yuz={'head/head-oval': .5}),
    dict(s='female', yas={'young': .7, 'old': .3}, kilo=.25, kas=-.2, boy=1.62, ust='tunik', alt='kumas', sac='ortu', yuz={'head/head-round': .5}),
    dict(s='male', yas={'young': .85, 'old': .15}, kilo=.1, kas=.5, boy=1.85, ust='ceket', alt='kot', sac='kisa2', sakal=1, yuz={'head/head-square': .7}),
    dict(s='female', yas={'young': .9, 'old': .1}, kilo=0, kas=0, boy=1.66, ust='bluz', alt='etek', sac='topuz', yuz={'head/head-diamond': .5}),
    dict(s='male', yas={'old': 1}, kilo=.15, kas=-.3, boy=1.68, ust='hirka', alt='kumas', sac='seyrek', biyik=1, kasket=1, yuz={'nose/nose-hump-incr': .8, 'head/head-rectangular': .6}),
    dict(s='female', yas={'old': 1}, kilo=.5, kas=-.3, boy=1.55, ust='tunik', alt='etekuzun', sac='ortu', yuz={'head/head-round': .7}),
    dict(s='male', yas={'young': 1}, kilo=-.55, kas=-.1, boy=1.77, ust='kapson', alt='kot', sac='kivircik', yuz={'head/head-triangular': .5}),
    dict(s='female', yas={'young': 1}, kilo=.1, kas=.1, boy=1.72, ust='kaban', alt='kot', sac='kut', yuz={'head/head-square': .3}),
    dict(s='male', yas={'child': 1}, kilo=0, kas=0, boy=1.38, ust='tisort', alt='sort', sac='kisa', yuz={}),
    dict(s='female', yas={'child': 1}, kilo=-.1, kas=0, boy=1.28, ust='tisort', alt='etek', sac='uzun', yuz={}),
]

def bicim(k):
    d = np.zeros((NV, 3)); s = k['s']
    def eksen(v, ad): return [(f'average{ad}', 1 - abs(v)), ((f'max{ad}' if v > 0 else f'min{ad}'), abs(v))]
    for y, wy in k['yas'].items():
        d += wy * hedef(f'macrodetails/caucasian-{s}-{y}')
        for m, wm in eksen(k['kas'], 'muscle'):
            for w, ww in eksen(k['kilo'], 'weight'):
                if wm * ww > 1e-6: d += wy * wm * ww * hedef(f'macrodetails/universal-{s}-{y}-{m}-{w}')
    for t, w in k['yuz'].items(): d += w * hedef(t)
    P = (V0 + d) * .1; ayak = np.unique(np.concatenate([f for f in GOVDE])); P[:, 1] -= P[ayak, 1].min(); return P * (k['boy'] / P[ayak, 1].max())

def eklem(P, ad, uc='head'): return P[RIG['joints'][RIG['bones'][ad][uc]]].mean(0)
TELYER = (-.004, .012, .027)   # telefon merkezi: orta parmak kökünden parmak yönünde, işaret parmağına doğru, avuçtan dışa (m)
KAVRA = ((1, .12), (2, 1.0), (3, .75))
def parmak_kivir(P):
    """Dik duran parmakları doğal gevşek haline getirir (dinlenme pozunu değiştirir); sağ el telefon tutacak kadar kapalıdır"""
    for S in 'LR':
        bilek = eklem(P, f'wrist.{S}'); orta = eklem(P, f'finger3-1.{S}'); yan = eklem(P, f'finger2-1.{S}') - eklem(P, f'finger5-1.{S}')
        ax0 = np.cross(orta - bilek, yan); ax0 /= np.linalg.norm(ax0); avuc = ax0 if ax0[1] < 0 else -ax0      # avuç aşağı/içe bakar
        for f in range(1, 6):
            for b, a in (((1, .12), (2, .22), (3, .2)) if S == 'R' and f == 2 else KAVRA if S == 'R' else ((1, .28), (2, .42), (3, .3))) if f > 1 else ((2, .25), (3, .25)):
                ad = f'finger{f}-{b}.{S}'; o = eklem(P, ad); yon = eklem(P, ad, 'tail') - o; ax = np.cross(yon, avuc); ax /= np.linalg.norm(ax); a *= 1 + .18 * (f - 2)
                w = np.zeros(NV)
                for n in range(b, 4):
                    L = np.array(AGIR.get(f'finger{f}-{n}.{S}', [])); w[L[:, 0].astype(int)] += L[:, 1]
                idx = np.concatenate([np.nonzero(w)[0], np.concatenate([RIG['joints'][RIG['bones'][f'finger{f}-{n}.{S}'][u]] for n in range(b, 4) for u in ('head', 'tail')]).astype(int)]); idx = np.unique(idx)
                q = P[idx] - o; c, s_ = cos(a), sin(a); r = q * c + np.cross(ax, q) * s_ + ax * (q @ ax)[:, None] * (1 - c); ww = np.where(w[idx] > 0, np.minimum(w[idx], 1), 1)[:, None]; P[idx] = o + q * (1 - ww) + r * ww
    return P

# ---- ağ yardımcıları (y yukarı, z ileri; Blender'a yazarken çevrilir)
B2 = lambda p: (p[0], -p[2], p[1])
def alt_ag(P, yuz):
    idx = np.unique(np.concatenate([np.array(f) for f in yuz])); m = -np.ones(NV, int); m[idx] = np.arange(len(idx)); return P[idx].copy(), [[int(m[i]) for i in f] for f in yuz], idx
def komsu(n, F):
    e = {tuple(sorted((f[i], f[(i + 1) % len(f)]))) for f in F for i in range(len(f))}; return np.array(sorted(e))
def sinir(F):
    say = {}
    for f in F:
        for i in range(len(f)): e = (f[i], f[(i + 1) % len(f)]); say.setdefault(tuple(sorted(e)), []).append(e)
    return [v[0] for v in say.values() if len(v) == 1]
def normal(P, F):
    n = np.zeros_like(P)
    for f in F:
        a = np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]) + (np.cross(P[f[2]] - P[f[0]], P[f[3]] - P[f[0]]) if len(f) > 3 else 0)
        for i in f: n[i] += a
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def yumusat(P, F, n, kuvvet=.5, sabit=True):
    E = komsu(len(P), F); d = np.zeros(len(P)); np.add.at(d, E[:, 0], 1); np.add.at(d, E[:, 1], 1); kilit = np.zeros(len(P), bool)
    if sabit: kilit[[i for e in sinir(F) for i in e]] = True
    for _ in range(n):
        s = np.zeros_like(P); np.add.at(s, E[:, 0], P[E[:, 1]]); np.add.at(s, E[:, 1], P[E[:, 0]]); q = P + (s / np.maximum(d, 1)[:, None] - P) * kuvvet; P = np.where(kilit[:, None], P, q)
    return P
def halkalar(F):
    """Açık kenarlar, sıralı halkalar halinde"""
    nxt = {a: b for a, b in sinir(F)}; out = []
    while nxt:
        a = next(iter(nxt)); L = [a]
        while L[-1] in nxt:
            b = nxt.pop(L[-1])
            if b == L[0]: break
            L.append(b)
        if len(L) > 5: out.append(L)
    return out

def halka_duz(P, F, n=10, duz=lambda c: False, egik=lambda c: False):
    """Tırtıklı açık kenarları halka boyunca yumuşatır; duz(merkez) doğruysa halka yatay düzleme oturur"""
    P = P.copy()
    for L in halkalar(F):
        q = P[L]
        for _ in range(n): q = q * .4 + (np.roll(q, 1, 0) + np.roll(q, -1, 0)) * .3
        if duz(q.mean(0)): q[:, 1] = q[:, 1].mean()
        if egik(q.mean(0)): q[:, 1] = np.polyval(np.polyfit(q[:, 2], q[:, 1], 1), q[:, 2])
        P[L] = q
    E = komsu(len(P), F); kenar = np.zeros(len(P), bool); kenar[[i for L in halkalar(F) for i in L]] = True; d = np.zeros(len(P)); np.add.at(d, E[:, 0], 1); np.add.at(d, E[:, 1], 1); yk = kenar.copy()
    for _ in range(3): m = yk[E[:, 0]] | yk[E[:, 1]]; yk[E[m].ravel()] = True
    for _ in range(4): o = np.zeros_like(P); np.add.at(o, E[:, 0], P[E[:, 1]]); np.add.at(o, E[:, 1], P[E[:, 0]]); P = np.where((yk & ~kenar)[:, None], P * .5 + .5 * o / np.maximum(d, 1)[:, None], P)
    return P

class Parca:
    """Bir kıyafet/gövde parçası: köşe, yüz, kemik ağırlığı, renk çarpanı fonksiyonu"""
    def __init__(s, ad, tur, P, F, W, hedef_ucgen, renk=None, kat=1, uv=1.0): s.ad, s.tur, s.P, s.F, s.W, s.n, s.renk, s.kat, s.uv = ad, tur, np.array(P, float), F, np.array(W, float), hedef_ucgen, renk, kat, uv
    def kenar(s, L, *halka):
        """Açık halkayı kaydırılmış kopyalarla uzatır: halka = her biri (köşe → yeni konum) fonksiyonu"""
        once = L
        for fn in halka:
            b = len(s.P); s.P = np.vstack([s.P, [fn(i, s.P[i]) for i in L]]); s.W = np.vstack([s.W, s.W[L]]); y = list(range(b, b + len(L)))
            for i in range(len(L)): j = (i + 1) % len(L); s.F.append([once[j], once[i], y[i], y[j]])
            once = y; L = once
        return once

def kutu(lo, hi, r=.0):
    x0, y0, z0 = lo; x1, y1, z1 = hi; P = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; return np.array(P, float), [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
def yaygin(p, *s): return sum(sin(p[0] * a + p[1] * b + p[2] * c + d) for a, b, c, d in s) / len(s)
KUMAS = ((23, 31, 17, 0), (-41, 19, 29, 1.7), (13, -57, 11, 3.1), (61, 37, -43, .6))
def kivrim(p, g=.1): return 1 - g * .5 + g * .5 * yaygin(p, *KUMAS) * 1.6
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(max((x - a) / (b - a), 0), 1))

def kisi(no, k):
    P = parmak_kivir(bicim(k)); J = np.array([eklem(P, b) for b in BASI]); boy = P[np.unique(np.concatenate(GOVDE)), 1].max(); kadin, cocuk = k['s'] == 'female', 'child' in k['yas']; yasli = k['yas'].get('old', 0)
    N = normal(P, GOVDE + TAYT + ETEK); parcalar = []; goz = [P[g].mean(0) for g in GOZ]; gy, gz = (goz[0] + goz[1])[1] / 2, (goz[0] + goz[1])[2] / 2; ara = abs(goz[0][0]); hs = ara / .031                       # baş ölçeği
    Yk, Yo = J[0][1], J[7][1]; kol_yon = {S: J[9 + i] - J[7 + i] for i, S in enumerate('LR')}
    kolda = lambda v: BASKIN[v] in (7, 8, 9, 10, 11, 12)
    def kol_t(v):                                                                       # 0 omuz … 1 dirsek … 2 bilek
        i = 0 if P[v][0] > 0 else 1; a, b, c = J[7 + i], J[9 + i], J[11 + i]; u = np.dot(P[v] - a, b - a) / np.dot(b - a, b - a); w = np.dot(P[v] - b, c - b) / np.dot(c - b, c - b); return 1 + w if w > 0 and u > .9 else u
    ort = lambda f, fn: sum(fn(v) for v in f) / len(f)

    # ==== kumaş gövdesi
    U, A = k['ust'], k['alt']; kisa_kol = U in ('tisort',) or (U == 'bluz' and no == 5); kalin = {'tisort': .010, 'gomlek': .013, 'bluz': .008, 'tunik': .014, 'ceket': .021, 'hirka': .018, 'kapson': .021, 'kaban': .023}[U] * (.8 if cocuk else 1)
    kol_son = .62 if kisa_kol else 1.90; etekli = U in ('tunik', 'kaban'); bel = Yk + .045; alt_sinir = Yk - .035 if U in ('ceket', 'hirka', 'kapson', 'gomlek', 'tisort') else Yk - .01
    def ustte(f):
        if any(kolda(v) for v in f): return ort(f, kol_t) < kol_son
        return ort(f, lambda v: P[v][1]) > alt_sinir and BASKIN[f[0]] not in (4,) and ort(f, lambda v: W0[v][3] + W0[v][4]) < (.3 if U in ('tisort', 'bluz') else .6)
    Fu = [f for f in TAYT if ustte(f)]; p, F, idx = alt_ag(P, Fu); p = halka_duz(p, F, 10, lambda c: abs(c[0]) < .05 and c[1] < Yo - .1, lambda c: abs(c[0]) < .05 and c[1] > Yo - .1); p = yumusat(p, F, 5 if kalin < .012 else 9); n = normal(p, F)
    gog = np.array([smooth(Yk + .02, Yk + .16, q[1]) for q in p]); kol = np.array([1. if kolda(v) else 0. for v in idx]); bol = kalin * (1 + (1 - gog) * (1 - kol) * .55); p = p + n * bol[:, None]
    p[:, 2] += np.where((kol < .5) & (p[:, 2] < J[2][2] - .02), -.006, 0)
    dugme = U in ('gomlek', 'ceket', 'hirka', 'kaban'); acik = U in ('ceket', 'hirka'); cizgili = U == 'bluz' and no == 2; ekose = U == 'gomlek'
    def r_ust(q):
        c = kivrim(q, .07); x, y, z = q; c *= 1 - .13 * max(0, sin(y * 105 + 3.2 * sin(x * 17 + z * 9))) ** 2 * (smooth(Yk + .16, Yk + .04, y) if not kolda_q(q) else .9); on = z > J[2][2] + .02 and abs(x) < .16
        if cizgili and int((y + 5) / .022) % 2 == 0: c *= .52
        if ekose: c *= (.8 if int((x + 5) / .026) % 2 else 1) * (.8 if int((y + 5) / .026) % 2 else 1)
        if U == 'hirka' and not kolda_q(q): c *= .86 + .14 * abs(sin(x * 260))
        if on and U == 'kapson':
            if abs(x) < .004: c *= .5
            if Yk + .03 < y < Yk + .035 + .14 and abs(x) < .13 and (abs(abs(x) - .125 + (y - Yk - .03) * .35) < .004 or abs(y - Yk - .17) < .004): c *= .62
        if on and acik:
            v_ = .012 + .10 * max(0, y - Yo + .20) ; c *= .45 if abs(abs(x) - v_) < .003 else (.42 if U == 'ceket' else 1.35) if abs(x) < v_ else 1
        if on and dugme and not acik:
            if abs(x - .013) < .0022: c *= .6
            if abs(x) < .007 and abs(((y - Yk) % .085) - .04) < .007: return (.35, .33, .3)
        if on and U in ('ceket', 'kaban') and abs(y - (Yk + .06)) < .003 and .06 < abs(x) < .14: c *= .5
        if U == 'tisort' and no == 0 and Yo - .19 < y < Yo - .12: c *= .45 if Yo - .18 < y < Yo - .13 else 1.5
        return (c, c, c)
    def kolda_q(q): return abs(q[0]) > abs(J[7][0]) + .02
    ust = Parca('ust', UST, p, F, W0[idx], 1500 if not cocuk else 1100, r_ust, uv=1.1)
    idx_ust = idx
    for L in halkalar(F):
        c = ust.P[L].mean(0); boyunda = abs(c[0]) < .05 and c[1] > Yo - .05; etekte = abs(c[0]) < .05 and not boyunda; R = np.linalg.norm(ust.P[L] - c, axis=1).mean()
        if boyunda:
            yk = {'gomlek': .032, 'ceket': .03, 'kaban': .045, 'hirka': .012, 'kapson': .03}.get(U, .006); disa = .010 if yk > .02 else .002
            ust.kenar(L, lambda i, q: q + (c - q) * np.array([.03, 0, .03]) + [0, yk, 0], lambda i, q: q + (q - c) * np.array([disa / R, 0, disa / R]) * 1.2 - [0, yk * .75, 0]) if yk > .02 else ust.kenar(L, lambda i, q: q + (c - q) * np.array([.07, 0, .07]) + [0, .004, 0], lambda i, q: q + (c - q) * np.array([.05, .0, .05]) - [0, .012, 0])
        elif etekte:
            if etekli:                                                                   # tunik / kaban: aşağı doğru açılan etek
                uz = .30 if U == 'tunik' else .36; ADIM = 6; ust.kenar(L, *[(lambda i, q, t=t: np.array([q[0] * (1 + .055 * (1.2 if t < 3 else .6)), q[1] - uz / ADIM, (q[2] - c[2]) * (1 + .05 * (1.2 if t < 3 else .6)) + c[2]])) for t in range(ADIM)], lambda i, q: q * [.96, 1, .96] + [0, .01, 0])
            else: ust.kenar(L, lambda i, q: c + (q - c) * np.array([1.0, 1, 1.0]) - [0, .02, 0], lambda i, q: c + (q - c) * np.array([.93, 1, .93]) + [0, .012, 0])
        else: yon = kol_yon['L' if c[0] > 0 else 'R']; yon = yon / np.linalg.norm(yon); ust.kenar(L, lambda i, q: q + yon * .008, lambda i, q: c + (q - c) * .8 - yon * .004, lambda i, q: c + (q - c) * .7 - yon * .03)
    if etekli:                                                                           # etek köşeleri iki bacağa yumuşak dağılır
        for i in range(len(p), len(ust.P)):
            q = ust.P[i]
            if q[1] < alt_sinir - .005 and abs(q[0]) < .4: t = smooth(alt_sinir, alt_sinir - .4, q[1]) * .62; s_ = smooth(-.09, .09, q[0]); w = np.zeros(21); w[0] = 1 - t; w[13] = t * s_; w[14] = t * (1 - s_); ust.W[i] = w
    parcalar.append(ust)

    # ==== alt: pantolon / şort / etek
    etek = A.startswith('etek')
    if not etek:
        dip = {'kot': .085, 'kumas': .085, 'sort': J[15][1] - .02}[A]; Fa = [f for f in TAYT if not any(kolda(v) for v in f) and dip < ort(f, lambda v: P[v][1]) < bel + .05 and BASKIN[f[0]] in (0, 1, 2, 13, 14, 15, 16, 17, 18)]
        p, F, idx = alt_ag(P, Fa); p = halka_duz(p, F, 6, lambda c: True); p = yumusat(p, F, 4 if A == 'kot' else 8); n = normal(p, F); inc = np.array([1 - smooth(J[17][1], J[15][1], q[1]) for q in p]); p = p + n * ((.007 if A == 'kot' else .012) + inc * (.006 if A == 'kot' else .012) + (.012 if A == 'sort' else 0))[:, None]
        def r_alt(q):
            x, y, z = q; c = kivrim(q, .08); bx = abs(x) - abs(J[13][0]); c *= 1 - .14 * max(0, sin(y * 160)) * (smooth(.12, .06, abs(y - J[15][1])) + smooth(.2, .1, y))
            if A == 'kot':
                c *= 1.0 + .22 * smooth(.055, 0, abs(bx)) * smooth(Yk + .02, Yk - .1, y) * smooth(J[15][1] - .1, J[15][1] + .05, y) * (1 if z > J[13][2] - .02 else .4)
                if z < J[13][2] - .03 and Yk - .12 < y < Yk - .0 and .025 < abs(x) < .125 and (abs(abs(x) - .03) < .003 or abs(abs(x) - .12) < .003 or abs(y - Yk + .115) < .003 or abs(y - Yk + .004) < .003): c *= .55
            elif abs(bx) < .003 and z > J[13][2]: c *= 1.16                              # ütü izi
            if abs(abs(x) - abs(J[13][0]) - .085) < .002: c *= .7
            return (c, c, c)
        alt = Parca('alt', ALT, p, F, W0[idx], 1250 if not cocuk else 900, r_alt)
        for L in halkalar(F):
            c = alt.P[L].mean(0)
            if c[1] < bel - .05: yb = c[1] - .012 if A == 'sort' else .022; alt.kenar(L, lambda i, q: np.array([c[0] + (q[0] - c[0]) * 1.03, yb, c[2] + .004 + (q[2] - c[2]) * 1.03]), lambda i, q: c + (q - c) * np.array([.86, 1, .86]) + [0, .004, 0], lambda i, q: c + (q - c) * np.array([.92, 1, .92]) + [0, .05, 0])
        parcalar.append(alt)
    else:
        dipy = J[15][1] - (.06 if A == 'etek' else J[15][1] - .10); Fa = [f for f in ETEK if ort(f, lambda v: P[v][1]) > dipy - .03]; p, F, idx = alt_ag(P, Fa); p = halka_duz(p, F, 4, lambda c: True); p = yumusat(p, F, 3); cz = p[:, 2].mean(); w = []
        for i, q in enumerate(p):
            t = smooth(Yk + .06, dipy, q[1]); a = np.arctan2(q[2] - cz, q[0]); g_ = 1 + t * (.10 if A == 'etek' else .05) + t * .035 * sin(a * 11); p[i] = [q[0] * g_, q[1], cz + (q[2] - cz) * g_]; tt = smooth(Yk + .02, dipy, q[1]) * .8; s_ = smooth(-.1, .1, q[0]); ww = np.zeros(21); ww[0] = 1 - tt; ww[13] = tt * s_; ww[14] = tt * (1 - s_)
            if A != 'etek': d = smooth(J[15][1], dipy, q[1]) * .75; ww[15], ww[16] = ww[13] * d, ww[14] * d; ww[13] *= 1 - d; ww[14] *= 1 - d
            w.append(ww)
        def r_etek(q): a = np.arctan2(q[2] - cz, q[0]); c = kivrim(q, .12) * (1 - .16 * smooth(Yk, dipy, q[1]) * (sin(a * 11 + 1.2) * .5 + .5)); return (c, c, c) if A == 'etek' else ((c, c, c) if (int((q[0] + 5) / .035) + int((q[1] + 5) / .035)) % 3 else (c * .72,) * 3)
        alt = Parca('alt', ALT, p, F, w, 900, r_etek)
        for L in halkalar(F):
            c = alt.P[L].mean(0)
            if c[1] < Yk - .1: alt.kenar(L, lambda i, q: q + (c - q) * [.05, 0, .05] + [0, .012, 0])
        parcalar.append(alt)

    gb = BVHTree.FromPolygons([tuple(q) for q in P], GOVDE)
    for pr, n_, m_ in ((ust, len(idx_ust), .006), (alt, len(idx), .004)):
        for i in range(n_):
            h, nn, _, _ = gb.find_nearest(Vector(pr.P[i]))
            if pr is alt and pr.P[i][1] > alt_sinir + .025: pr.P[i] = np.array(h + nn * .001)      # gömleğin altında kalan bel
            elif (Vector(pr.P[i]) - h).dot(nn) < m_: pr.P[i] = np.array(h + nn * m_)
    ab = BVHTree.FromPolygons([tuple(q) for q in alt.P], alt.F); at_ = alt.P[:, 1].max() - .012
    for i, q in enumerate(ust.P):
        if q[1] < bel + .06 and abs(q[0]) < .3:
            h, nn, _, _ = ab.find_nearest(Vector(q)); m_ = .007 if i < len(idx_ust) else .003
            if h is not None and h[1] < at_ and (Vector(q) - h).dot(nn) < m_: t = h + nn * m_; ust.P[i] = (t[0], q[1], t[2])

    # ==== ten: baş, boyun, eller, açık kol/bacak
    bacak_acik = {'sort': (.03, J[15][1] + .06), 'etek': (.03, J[15][1] + .06), 'etekuzun': (.03, .14)}.get(A)
    def ten_mi(f):
        b = BASKIN[f[0]]
        if b in (4, 3): return True
        if b in (11, 12): return True
        if any(kolda(v) for v in f): return ort(f, kol_t) > kol_son - .1
        y = ort(f, lambda v: P[v][1])
        if b in (2, 5, 6): return y > Yo - .02 and ort(f, lambda v: abs(P[v][0])) < .1
        return bool(bacak_acik) and b in (13, 14, 15, 16, 17, 18) and bacak_acik[0] < y < bacak_acik[1]
    ic = lambda v: gz - .085 * hs < P[v][2] < gz - .02 * hs and abs(P[v][0]) < .035 * hs and gy - .11 * hs < P[v][1] < gy - .02 * hs                                    # ağız içi (görünmez)
    Ft = [f for f in GOVDE if ten_mi(f)]; TW = np.array([W0[v][3] + W0[v][4] for v in range(NV)])
    dud = DUDAK * (1 if kadin else .75)
    lash = P[KIRPIK]
    def ten_renk(q, m):
        r, g_, b = 1., 1., 1.; x, y, z = q; yz = z > gz - .03 * hs and y > gy - .13 * hs
        if yz:
            d = m['dudak']; r, g_, b = r * (1 - .10 * d), g_ * (1 - .42 * d), b * (1 - .36 * d)
            yan = np.hypot((abs(x) - .045 * hs) / (.022 * hs), (y - gy + .043 * hs) / (.02 * hs)); al = max(0, 1 - yan) * (.16 if kadin or cocuk else .09); g_ *= 1 - al; b *= 1 - al
            e = min(np.linalg.norm(np.array(q) - goz[i]) for i in (0, 1)); c = 1 - .16 * smooth(.024 * hs, .013 * hs, e); r *= c; g_ *= c * .985; b *= c * .985
            kd = np.linalg.norm(lash - np.array(q), axis=1).min(); c = 1 - (.62 if kadin else .42) * smooth(.0036 * hs, .0012 * hs, kd); r *= c; g_ *= c; b *= c
            if yasli: c = 1 - .10 * yasli * max(0, sin((y - gy) * 700 / hs)) * smooth(gy + .03 * hs, gy + .045 * hs, y); r *= c; g_ *= c; b *= c
        if not kadin and not cocuk and not k.get('sakal'):                             # tıraşlı sakal gölgesi
            s_ = m['sakal'] * .20; r *= 1 - s_; g_ *= 1 - s_ * .85; b *= 1 - s_ * .7
        c = 1 + .012 * yaygin(q, (90, 70, 80, 0), (-130, 60, 110, 2)); return (r * c, g_ * c, b * c)
    def sakal_m(v):                                                                     # çene, yanak altı, bıyık bölgesi
        x, y, z = P[v]; cy = gy - .075 * hs; return smooth(gy - .035 * hs, gy - .06 * hs, y + abs(x) * -.25) * smooth(gz - .085 * hs, gz - .055 * hs, z) * smooth(gy - .135 * hs, gy - .115 * hs, y) if TW[v] > .5 else 0
    SK = np.array([sakal_m(v) if P[v][1] > gy - .16 * hs else 0 for v in range(NV)])
    for ad, sec, n_, uv in (('bas', lambda f: BASKIN[f[0]] in (2, 3, 4, 5, 6), 2300, 2.1), ('elL', lambda f: BASKIN[f[0]] in (7, 9, 11), 520 if kisa_kol else 380, .9), ('elR', lambda f: BASKIN[f[0]] in (8, 10, 12), 520 if kisa_kol else 380, .9), ('bacak', lambda f: BASKIN[f[0]] in (13, 14, 15, 16, 17, 18), 460, .8)):
        Fs = [f for f in Ft if sec(f) and not all(ic(v) for v in f)]
        if not Fs: continue
        p, F, idx = alt_ag(P, Fs); q_ = Parca(ad, TEN, p, F, W0[idx], n_, ten_renk, kat=1, uv=uv); q_.maske = {'dudak': dud[idx], 'sakal': SK[idx]}; parcalar.append(q_)
    # gözler
    for i, g_ in enumerate(GOZ):
        Fg = GRUP[f"helper-{'lr'[i]}-eye"]; p, F, idx = alt_ag(P, Fg); c = goz[i]; R = np.linalg.norm(p - c, axis=1).max()
        def r_goz(q, c=c, R=R):
            d = np.array(q) - c; a = np.hypot(d[0], d[1]) / R; R = float(R)
            if d[2] < 0: return (1.3, 1.2, 1.15)
            if np.hypot(d[0] + .15 * R, d[1] - .18 * R) < .09 * R: return (1.6, 1.6, 1.6)
            return (.03, .03, .03) if a < .22 else (.26, .15, .09) if a < .46 else (.08, .05, .04) if a < .53 else (1.3, 1.24, 1.18)
        w = np.zeros((len(p), 21)); w[:, 4] = 1; parcalar.append(Parca(f'goz{i}', SABIT, p, F, w, 90, r_goz, kat=3, uv=2.2))
    # kaşlar: alın yüzeyine oturan ince şeritler
    bvh_g = BVHTree.FromPolygons([tuple(q) for q in P], [f for f in GOVDE if BASKIN[f[0]] == 4])
    def yuze(x, y, d):
        h = bvh_g.ray_cast(Vector((x, y, gz + .2)), Vector((0, 0, -1))); return np.array(h[0]) + np.array(h[1]) * d if h[0] is not None else None
    kp, kf = [], []
    for s_ in (1, -1):
        b0 = len(kp); M = 8
        for j in range(M + 1):
            t = j / M; x = s_ * (ara + (-.019 + .042 * t) * hs); y = gy + (.0185 + .0065 * sin(t * pi * .72) - .003 * t * t) * hs; e = (.0052 if not kadin else .0036) * hs * (1 - .75 * t ** 2) * (1.15 if not kadin else 1)
            for yy in (y - e * .5, y + e * .5): q = yuze(x, yy, .0014); kp.append(q if q is not None else np.array([x, yy, gz]))
        for j in range(M): a = b0 + j * 2; kf.append([a, a + 2, a + 3, a + 1] if s_ > 0 else [a, a + 1, a + 3, a + 2])
    w = np.zeros((len(kp), 21)); w[:, 4] = 1; parcalar.append(Parca('kas', SAC, kp, kf, w, 40, lambda q: (.8 + .25 * sin(q[0] * 2600), ) * 3, uv=1.6))

    # ==== saç / başörtüsü / sakal: kafa derisinden kabuk
    HD = [f for f in GOVDE if BASKIN[f[0]] == 4]; tepe = max(P[v][1] for f in HD for v in f); arka = min(P[v][2] for f in HD for v in f if P[v][1] > gy); ku = lambda v: abs(P[v][0]) > .066 * hs and gy - .045 * hs < P[v][1] < gy + .028 * hs and gz - .115 * hs < P[v][2] < gz - .05 * hs    # kulak
    def sac_cizgi(v, S):
        x, y, z = P[v]; on = gz - z                                                    # önden arkaya uzaklık
        t = on / hs; h = np.interp(t, [-.03, .01, .035, .055, .075, .1, .14, .2], {'kisa': [.062, .060, .045, .018, .012, -.03, -.055, -.06], 'seyrek': [.2, .2, .09, .02, .0, -.03, -.055, -.06], 'uzun': [.064, .058, .034, .0, -.03, -.06, -.07, -.07]}[S]); return (y - gy) / hs - h
    def kabuk(ad, sec, kal, tur, n_, renk, puruz=0., yum=3, W=None, uv=1.2, kapat=True, duz=True):
        Fh = [f for f in GOVDE if BASKIN[f[0]] in (3, 4) and sec(f)]; p, F, idx = alt_ag(P, Fh); p0 = p.copy(); p = halka_duz(p, F, 12) if duz else p; nn = normal(p, F); d = np.array([kal(v) for v in idx]); p = p + nn * d[:, None]; p = yumusat(p, F, yum)
        if puruz: p += nn * np.array([puruz * yaygin(q, (70, 40, 90, 0), (-110, 90, 60, 1), (150, -80, 120, 2)) for q in p])[:, None] * 1.6
        q_ = Parca(ad, tur, p, F, W0[idx] if W is None else W(idx), n_, renk, uv=uv)
        if kapat:
            for L in halkalar(F): c = q_.P[L].mean(0); q_.kenar(L, lambda i, q: q - nn[i] * (d[i] + .004) if i < len(idx) else q)
        parcalar.append(q_); return q_
    def tel(q, s_=1.): a = np.arctan2(q[0], q[2] - gz + .08 * hs); c = .78 + .2 * sin(a * 46 + sin(q[1] * 60) * 1.4) + .12 * sin(a * 101 + q[1] * 40); return (c * s_,) * 3
    S = k['sac']
    if S in ('kisa', 'kisa2', 'seyrek', 'kivircik', 'topuz', 'kut', 'uzun'):
        tip = 'seyrek' if S == 'seyrek' else 'uzun' if S in ('topuz', 'kut', 'uzun') else 'kisa'
        ust_k = {'kisa': .016, 'kisa2': .024, 'seyrek': .005, 'kivircik': .034, 'topuz': .010, 'kut': .022, 'uzun': .018}[S] * hs
        def kal(v): t = smooth(gy, gy + .08 * hs, P[v][1]); ke = smooth(0, .035, sac_cizgi(v, tip)); return .0025 * hs + (.003 * hs + ust_k * t) * ke + (.008 * hs if S == 'kisa2' and P[v][2] > gz - .05 * hs and P[v][1] > gy + .07 * hs else 0) + (.012 * hs * (1 - t) if S == 'kivircik' else 0)
        kabuk('sac', lambda f: ort(f, lambda v: sac_cizgi(v, tip)) > 0 and (S in ('kut', 'uzun') or not any(ku(v) for v in f)), kal, SAC, 620, tel, puruz=.012 * hs if S == 'kivircik' else .003 * hs, yum=2)
        if S == 'topuz':
            c = np.array([0, gy + .055 * hs, arka - .018 * hs]); bp, bf = [], []; R = .034 * hs; m1, m2 = 7, 12
            for i in range(m1 + 1):
                for j in range(m2): a, b = pi * i / m1, 2 * pi * j / m2; bp.append(c + R * np.array([sin(a) * cos(b), cos(a) * .9, sin(a) * sin(b)]))
            for i in range(m1):
                for j in range(m2): bf.append([i * m2 + j, i * m2 + (j + 1) % m2, (i + 1) * m2 + (j + 1) % m2, (i + 1) * m2 + j])
            w = np.zeros((len(bp), 21)); w[:, 4] = 1; parcalar.append(Parca('topuz', SAC, bp, bf, w, 150, lambda q: (.75 + .25 * sin(q[1] * 420 + q[0] * 300),) * 3))
        if S in ('kut', 'uzun'):                                                        # enseye / omuza inen kütle: yüzü açık bırakan perde
            uz = .10 * hs if S == 'kut' else .235 * hs; y0 = .065 * hs; m, h_ = 30, 11; bp, bf, w = [], [], []; cz = gz - .085 * hs
            for i in range(h_ + 1):
                t = i / h_; y = gy + y0 - (uz + y0) * t; ust_ = smooth(gy + .02 * hs, gy + y0, y)
                for j in range(m + 1):
                    a = -2.12 + 4.24 * j / m; on_ = smooth(1.5, 2.1, abs(a)); rx = (.0905 + .004 * sin(t * pi) - .016 * ust_ - .006 * on_) * hs; rz = (.100 + .004 * sin(t * pi) - .012 * ust_) * hs; dal = .004 * hs * sin(a * 9 + t * 3) * t; q = np.array([sin(a) * (rx + dal), y + (.012 * hs * sin(a * 7) if i == h_ else 0), cz - cos(a) * (rz + dal)])
                    if y < Yo + .09 * hs: q[2] = min(q[2], np.interp(y, [Yo - .1, Yo + .09 * hs], [J[3][2] - .075 * hs, cz + .02])) if abs(a) < 1.2 else q[2]; q[0] *= 1 + .12 * smooth(Yo + .09 * hs, Yo - .04, y)
                    bp.append(q); ww = np.zeros(21); g2 = smooth(gy - .1 * hs, gy - .24 * hs, y) * .75; ww[4], ww[2] = 1 - g2, g2; w.append(ww)
            for i in range(h_):
                for j in range(m): a = i * (m + 1) + j; bf.append([a, a + 1, a + m + 2, a + m + 1])
            ic_ = len(bp); bp += [np.array([q[0] * .86, q[1], cz + (q[2] - cz) * .86]) for q in bp[:ic_]]; w += w[:ic_]; bf += [[x + ic_ for x in f][::-1] for f in bf]
            for j in range(m): a = h_ * (m + 1) + j; bf.append([a, a + 1, a + ic_ + 1, a + ic_])
            for i in range(h_):
                for j, ters in ((0, 0), (m, 1)): a = i * (m + 1) + j; f = [a, a + ic_, a + ic_ + m + 1, a + m + 1]; bf.append(f if ters else f[::-1])
            parcalar.append(Parca('perde', SAC, bp, bf, w, 620, tel))
    if S == 'ortu':
        cz = J[4][2]
        def yuz_acik(v): x, y, z = P[v]; return z > gz - .062 * hs and (x / (.059 * hs)) ** 2 + ((y - gy + .024 * hs) / (.080 * hs)) ** 2 < 1
        def kum(q): c = kivrim(q, .2) * (1 - .1 * max(0, sin(q[1] * 150 + abs(q[0]) * 60))); return (c * (1.0 if (int((q[0] + 5) / .03) + int((q[1] + 5) / .03)) % 4 else .8),) * 3
        o = kabuk('ortu', lambda f: BASKIN[f[0]] in (3, 4) and not any(yuz_acik(v) for v in f) and not all(ic(v) for v in f), lambda v: (.013 if P[v][1] > gy - .06 * hs else .022) * hs, AKSAN, 900, kum, yum=60, kapat=False)
        for i, q in enumerate(o.P):
            h, nn, _, _ = bvh_g.find_nearest(Vector(q)); kk = (.013 if q[2] < gz - .05 * hs else .006) * hs
            if (Vector(q) - h).dot(nn) < kk: o.P[i] = np.array(h + nn * kk)
        o.P = yumusat(o.P, o.F, 3)
        for L in halkalar(o.F):
            c = o.P[L].mean(0)
            if c[2] > cz - .01 and c[1] > gy - .1 * hs: o.P[L] = [np.array(bvh_g.find_nearest(Vector(q))[0]) * .35 + q * .65 for q in o.P[L]]; o.kenar(L, lambda i, q: (lambda h: np.array(h[0]) + np.array(h[1]) * .002)(bvh_g.find_nearest(Vector(q + (c - q) * .04))), lambda i, q: q + (q - c) * .05 - [0, 0, .006])
        sb = BVHTree.FromPolygons([tuple(q) for q in ust.P], ust.F); m, h_ = 34, 9; bp, bf, w = [], [], []
        for i in range(h_ + 1):
            t = i / h_; y = gy - .085 * hs + (Yo - .055 - gy + .085 * hs) * t ** .9; rx = np.interp(t, [0, .35, .6, 1], [.066 * hs, .080 * hs, .125, .178]); rz = np.interp(t, [0, .35, .6, 1], [.082 * hs, .076 * hs, .095, .125]); mz = np.interp(t, [0, .4, 1], [gz - .092 * hs, J[3][2] + .012, J[2][2] + .02])
            for j in range(m):
                a = 2 * pi * j / m; kv = 1 + .045 * sin(a * 5 + t * 5) * sin(t * pi) + .03 * sin(a * 9 - t * 7) * t; q = np.array([sin(a) * rx * kv, y - (.045 * max(0, cos(a)) ** 3 * t if i > 4 else 0), mz + cos(a) * rz * kv]); h, nn_, _, _ = sb.find_nearest(Vector(q))
                if t > .12 and h is not None and (Vector(q) - h).dot(nn_) < .010: q = np.array(h + nn_ * .012)
                elif t > .75 and h is not None: q = q * .4 + np.array(h + nn_ * .013) * .6
                bp.append(q); ww = np.zeros(21); g2 = smooth(.1, .6, t); ww[4], ww[3], ww[2] = (1 - g2) * .7, (1 - g2) * .3 + g2 * .15, g2 * .85; w.append(ww)
        for i in range(h_):
            for j in range(m): bf.append([i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m])
        dk = Parca('dokum', AKSAN, bp, bf, w, 620, kum); dk.kenar([h_ * m + j for j in range(m)], lambda i, q: q - [0, .006, 0], lambda i, q: q * [.96, 1, .96] + [0, .004, 0]); parcalar.append(dk)
    if k.get('kasket'):                                                                 # yaşlı amca kasketi
        q_ = kabuk('kasket', lambda f: ort(f, lambda v: P[v][1]) > gy + .045 * hs - max(0, gz - .05 * hs - ort(f, lambda v: P[v][2])) * .35, lambda v: .017 * hs + .012 * hs * smooth(gy + .06 * hs, gy + .1 * hs, P[v][1]), AKSAN, 420, lambda q: (kivrim(q, .1) * (.82 if (int((q[0] + 5) / .012) + int((q[2] + 5) / .012)) % 2 else 1),) * 3, yum=5)
        yy = gy + .052 * hs; bp, bf = [], []; m = 12
        for j in range(m + 1):
            a = -1.05 + 2.1 * j / m
            for r_, dy in ((.082, .006), (.128, -.006), (.126, -.012), (.082, -.002)): bp.append(np.array([sin(a) * r_ * .92 * hs, yy + dy * hs - .010 * hs * abs(sin(a)), gz - .085 * hs + cos(a) * (r_ + .012) * hs]))
        for j in range(m):
            for i in range(4): a = j * 4; bf.append([a + i, a + (i + 1) % 4, a + 4 + (i + 1) % 4, a + 4 + i])
        w = np.zeros((len(bp), 21)); w[:, 4] = 1; parcalar.append(Parca('siper', AKSAN, bp, bf, w, 90, lambda q: (.85, .85, .85)))
    if k.get('biyik') or k.get('sakal'):
        def bol_(v):
            x, y, z = P[v]; dx, dy = abs(x) / hs, (y - gy) / hs; byk = -.071 < dy < -.0545 + .10 * max(0, .012 - dx) * 0 and dx < .031 - (dy + .0545) * -.4 and z > gz - .02 * hs and DUDAK[v] < .25
            return byk or (bool(k.get('sakal')) and SK[v] > .45 and DUDAK[v] < .25 and not ku(v))
        kabuk('biyik', lambda f: all(bol_(v) for v in f), lambda v: (.0055 if k.get('biyik') else .0045) * hs, SAC, 260, lambda q: (.72 + .28 * sin(q[0] * 1500 + q[1] * 700),) * 3, yum=0, uv=1.5, duz=False)

    # ==== ayakkabı: ayağın yumuşatılmış kabuğu + taban
    for i in (0, 1):
        Fa = [f for f in GOVDE if BASKIN[f[0]] in (17 + i, 19 + i) or (BASKIN[f[0]] == 15 + i and ort(f, lambda v: P[v][1]) < J[17][1] + .02)]; v_ = P[np.unique(np.concatenate(Fa))]; v_ = v_[v_[:, 1] < J[17][1] + .035]
        zz = np.linspace(v_[:, 2].min() - .008, v_[:, 2].max() + .012, 13); bilek = J[17 + i]; bp, bf, w = [], [], []; m = 14
        for a, z in enumerate(zz):
            y_ = v_[np.abs(v_[:, 2] - np.clip(z, v_[:, 2].min() + .012, v_[:, 2].max() - .012)) < .016]; x0, x1 = y_[:, 0].min() - .004, y_[:, 0].max() + .004; u = a / 12; son = min(1, sin(min(u / .12, 1) * pi / 2) * .75 + .25) * min(1, .45 + .55 * sin(min((1 - u) / .2, 1) * pi / 2)); cx = (x0 + x1) / 2; hw = (x1 - x0) / 2 * son
            tv = min(y_[:, 1].max(), J[17][1] + .02) + .008; h = max(tv * (.75 + .25 * son), .04) if u > .45 else J[17][1] + .015
            for b in range(m):
                an = 2 * pi * b / m; sx, sy = cos(an), sin(an); X = cx + hw * np.sign(sx) * abs(sx) ** .72; Y = h * .5 + h * .5 * np.sign(sy) * abs(sy) ** (.8 if sy > 0 else .35)
                if u <= .45 and sy > .2: X = cx + (X - cx) * (1 - .22 * sy) + (bilek[0] - cx) * sy * .5
                bp.append([X, max(Y, 0) - .022, z]); ww = np.zeros(21); t = smooth(J[19 + i][2] - .015, J[19 + i][2] + .025, z); ww[17 + i], ww[19 + i] = 1 - t, t; w.append(ww)
        for a in range(12):
            for b in range(m): c = (b + 1) % m; bf.append([a * m + b, a * m + c, a * m + m + c, a * m + m + b][::1])
        bf += [[b for b in range(m)][::-1], [12 * m + b for b in range(m)]]
        def r_ayk(q, z0=zz[0], z1=zz[-1]):
            y = q[1] + .022; u = (q[2] - z0) / (z1 - z0)
            if y < .018: return (1.9, 1.85, 1.75) if A in ('kot', 'sort') else (.35, .32, .3)
            if .5 < u < .72 and y > .045 and abs((u * 100) % 5.5 - 2) < .8: return (1.7, 1.7, 1.65) if A in ('kot', 'sort') else (.6, .6, .6)
            return (kivrim(q, .08),) * 3
        parcalar.append(Parca(f'ayk{i}', AYAK, bp, bf, w, 260, r_ayk, kat=1, uv=.9))

    # ==== isteğe bağlı eşyalar (örnekten açılır): telefon, sırt/omuz çantası
    # telefon avuca çapraz oturur: arkası parmaklarda, parmak uçları sol kenarını, başparmak sağ kenarını sarar. Çerçevesi (merkez, yukarı, ekran yönü)
    # modele yazılır; hareket.ts kolu bu çerçeve göz hizasına ve ekran yüze gelecek şekilde çözer
    el = J[12]; oi = eklem(P, 'finger3-1.R'); yon = (oi - el) / np.linalg.norm(oi - el); yan = eklem(P, 'finger2-1.R') - eklem(P, 'finger5-1.R'); av = np.cross(yon, yan); av /= np.linalg.norm(av); av = av if av[1] < 0 else -av; yan -= yon * (yan @ yon); yan /= np.linalg.norm(yan)
    ust_ = (yon * .8 + yan) / np.linalg.norm(yon * .8 + yan); sag = np.cross(ust_, av); c = oi + yon * TELYER[0] + yan * TELYER[1] + av * TELYER[2]; kisi.tel = [[round(float(x), 4) for x in v] for v in (c - el, ust_, av)]
    bp, bf = [], []
    for lo, hi in (((-.036, -.075, -.004), (.036, .075, .004)), ((-.0335, -.0715, .003), (.0335, .0715, .0045)), ((-.03, .038, -.0058), (-.004, .068, -.003))):
        q_, f_ = kutu(lo, hi); n0 = len(bp); bp += [c + q @ np.array([sag, ust_, av]) for q in q_]; bf += [[n0 + v for v in f] for f in f_]
    bp = np.array(bp); w = np.zeros((len(bp), 21)); w[:, 12] = 1
    if np.dot(np.cross(sag, ust_), av) < 0: bf = [f[::-1] for f in bf]
    parcalar.append(Parca('telefon', TELEFON, bp, bf, w, 36, lambda q: (.62, .74, .9) if (np.array(q) - c) @ av > .0042 else (.10, .11, .13), uv=.3))
    if not cocuk:
        gz_ = min(q[2] for q in ust.P if abs(q[0]) < .12 and Yk + .15 < q[1] < Yo); bp, bf = [], []; m, h_ = 16, 7
        for i in range(h_ + 1):
            t = i / h_; y = Yk + .10 + (Yo - Yk - .10) * t; ww_ = .145 * (1 - .25 * t ** 3) * (.94 if i == 0 else 1); dz = .115 * (sin(min(t * 1.15 + .25, 1) * pi * .5)) * (1 - .35 * t ** 4)
            for j in range(m): a = 2 * pi * j / m; sx, sz = cos(a), sin(a); bp.append([ww_ * np.sign(sx) * abs(sx) ** .5, y, gz_ + .012 - dz * .5 + dz * .5 * np.sign(sz) * abs(sz) ** .55])
        for i in range(h_):
            for j in range(m): bf.append([i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m])
        bf += [list(range(m)), [h_ * m + j for j in range(m)][::-1]]; w = np.zeros((len(bp), 21)); w[:, 2] = .75; w[:, 1] = .25
        us = BVHTree.FromPolygons([tuple(q) for q in ust.P], ust.F)
        for s_ in (1, -1):                                                              # askılar: göğüsten omuza, sırta
            yol = []
            for j in range(13):
                t = j / 12; a = pi * t; x = s_ * (.095 - .02 * sin(a)); q = Vector((x, Yo - .16 + .24 * sin(a) + .02 * t, J[2][2] + .16 * cos(a))); h, nn, _, _ = us.find_nearest(q); yol.append((np.array(h), np.array(nn)))
            b0 = len(bp)
            for h, nn in yol:
                for e in (-.017, .017): bp.append(list(h + nn * .006 + np.array([e, 0, 0])))
            for j in range(12): a = b0 + j * 2; f = [a, a + 1, a + 3, a + 2]; bf.append(f if s_ else f)
            ww = np.zeros((26, 21)); ww[:, 2] = 1; w = np.vstack([w, ww])
        def r_canta(q): y = (q[1] - Yk - .1) / (Yo - Yk - .1); c = kivrim(q, .12); return (c * .55,) * 3 if q[2] > gz_ + .015 else (c * .5,) * 3 if abs(y - .55) < .012 or abs(abs(q[0]) - .1) < .003 and y < .55 else (c,) * 3
        parcalar.append(Parca('canta', CANTA, bp, bf, w, 260, r_canta, uv=.7))
    return parcalar, J, boy

# ---- Blender'a yazma, düşük çözünürlük, doku açma, pişirme
def nesne(ad, p, kat=0):
    m = bpy.data.meshes.new(ad); m.from_pydata([B2(q) for q in p.P], [], [f for f in p.F]); m.validate(clean_customdata=False); o = bpy.data.objects.new(ad, m); bpy.context.collection.objects.link(o)
    for b in range(21):
        g_ = o.vertex_groups.new(name=str(b))
        for i in np.nonzero(p.W[:, b] > .004)[0]: g_.add([int(i)], float(p.W[i, b]), 'REPLACE')
    if hasattr(p, 'maske'):
        for n_, v in p.maske.items(): v = np.concatenate([v, np.zeros(len(m.vertices) - len(v))]); a = m.attributes.new(n_, 'FLOAT', 'POINT'); a.data.foreach_set('value', v.astype(np.float32))
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    if p.ad[:3] in ('ayk', 'top', 'sip', 'per', 'can', 'tel', 'goz'): bmesh.ops.recalc_face_normals(bm, faces=bm.faces) if p.ad not in ('perde',) else None
    bm.to_mesh(m); bm.free(); m.shade_smooth(); return o
def uygula(o):
    d = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(o.evaluated_get(d)); o.modifiers.clear(); o.data = m; return o
def azalt(o, hedef_):
    m = o.modifiers.new('u', 'TRIANGULATE'); uygula(o); n = len(o.data.polygons)
    if n > hedef_: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = hedef_ / n; uygula(o)
    return o
def sec(*L, aktif=None):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = aktif or L[0]
MAT = None
def malzeme(im):
    m = bpy.data.materials.new('d'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.nodes.active = t; return m
def yuksek_mat():
    m = bpy.data.materials.new('y'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = 0; nt.links.new(a.outputs['Color'], b.inputs['Base Color']); return m

def uret(no):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = ORNEK; sc.cycles.use_denoising = False; sc.cycles.diffuse_bounces = 1; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('CEKIRDEK', 4))
    w = bpy.data.worlds.new('g'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; mr.inputs['To Min'].default_value = .62; mr.inputs['To Max'].default_value = 1.28; nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], bg.inputs['Strength']); bg.inputs['Color'].default_value = (1, 1, 1, 1)
    parcalar, J, boy = kisi(no, K[no]); ym = yuksek_mat(); im = bpy.data.images.new('doku', DOKU, DOKU, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; dm = malzeme(im); yuk, dus = [], []
    for p in parcalar:
        y = nesne('y' + p.ad, p)
        if p.ad not in ('telefon', 'kas'):
            s = y.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE' if p.ad in ('canta', 'siper') else 'CATMULL_CLARK'; n_ = len(y.data.polygons); s.levels = p.kat if n_ > 2500 or p.kat > 1 else 2; uygula(y)
        m = y.data; m.materials.clear(); m.materials.append(ym); a = m.attributes.new('renk', 'FLOAT_COLOR', 'POINT'); R = np.ones((len(m.vertices), 4), np.float32); mk = {n_: np.array([d.value for d in m.attributes[n_].data]) for n_ in getattr(p, 'maske', {})}
        for i, v in enumerate(m.vertices): q = (v.co[0], v.co[2], -v.co[1]); R[i, :3] = [min(max(c * .5, 0), 1) for c in (p.renk(q, {n_: mk[n_][i] for n_ in mk}) if mk else p.renk(q))]                                              # 0,5 = değişmeden
        a.data.foreach_set('color', R.ravel()); yuk.append(y)
        d = nesne('d' + p.ad, p)
        if len(d.data.polygons) * 2 < p.n and p.ad not in ('telefon', 'kas', 'canta', 'siper'): s = d.modifiers.new('s', 'SUBSURF'); s.levels = 1; uygula(d)
        azalt(d, p.n); d.data.materials.clear(); d.data.materials.append(dm); at = d.data.attributes.new('parca', 'INT', 'FACE'); at.data.foreach_set('value', [len(dus)] * len(d.data.polygons)); dus.append(d)
    # ortak doku açılımı
    sec(*dus); bpy.ops.object.join(); T = bpy.context.view_layer.objects.active; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=.004, area_weight=.2); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    pi_ = [d.value for d in T.data.attributes['parca'].data]; uvl = T.data.uv_layers.active.data
    for f in T.data.polygons:
        for l in f.loop_indices: uvl[l].uv *= parcalar[pi_[f.index]].uv
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.004, rotate=True, scale=True); bpy.ops.object.mode_set(mode='OBJECT')
    ayri = []
    for i in range(len(parcalar)):
        o = T.copy(); o.data = T.data.copy(); bpy.context.collection.objects.link(o); bm = bmesh.new(); bm.from_mesh(o.data); L = bm.faces.layers.int['parca']; bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[L] != i], context='FACES'); bm.to_mesh(o.data); bm.free(); ayri.append(o); o.hide_render = True
    T.hide_render = True
    for i, p in enumerate(parcalar):
        for j, y in enumerate(yuk): y.hide_render = j != i and (parcalar[j].tur in (TELEFON, CANTA) or p.tur in (TELEFON, CANTA))
        ayri[i].hide_render = False; sec(yuk[i], ayri[i], aktif=ayri[i]); e = .004 if p.ad in ('goz0', 'goz1', 'kas', 'telefon') else .012
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, use_selected_to_active=True, cage_extrusion=e, max_ray_distance=e * 2.5, use_clear=False, margin=0); ayri[i].hide_render = True
    a = np.array(im.pixels[:], np.float32).reshape(DOKU, DOKU, 4)
    np.save(f'{OUT}/k{no}-ham.npy', a[::-1, :, :].astype(np.float16))
    # ==== dışa aktarma: 3 ayrıntı düzeyi
    lod = []
    for sev, oran in ((0, 1), (1, .23), (2, .065)):
        P_, N_, U_, B_, W_, C_, I_ = [], [], [], [], [], [], []
        for i, p in enumerate(parcalar):
            if sev and p.ad in ('goz0', 'goz1', 'kas') and sev == 2: continue
            o = ayri[i]
            if sev: o = o.copy(); o.data = ayri[i].data.copy(); bpy.context.collection.objects.link(o); n_ = len(o.data.polygons); azalt(o, max(12, int(n_ * oran * (1.15 if p.ad == 'bas' else 1))))
            m = o.data; uvl = m.uv_layers.active.data; gor = {}
            for f in m.polygons:
                for l in f.loop_indices:
                    v = m.loops[l].vertex_index; u = tuple(round(x, 5) for x in uvl[l].uv); key = (v, u)
                    if key not in gor:
                        gor[key] = len(P_); q = m.vertices[v]; ws = sorted(((g_.weight, int(o.vertex_groups[g_.group].name)) for g_ in q.groups if g_.weight > .01), reverse=True)[:4] or [(1, 0)]; t = sum(x for x, _ in ws); P_.append((q.co[0], q.co[2], -q.co[1])); nn = q.normal; N_.append((nn[0], nn[2], -nn[1])); U_.append(u); B_.append([b for _, b in ws] + [0] * (4 - len(ws))); W_.append([x / t for x, _ in ws] + [0] * (4 - len(ws))); C_.append(p.tur)
                    I_.append(gor[key])
        lod.append((np.array(P_), np.array(N_), np.array(U_), np.array(B_), np.array(W_), np.array(C_), np.array(I_)))
    kafa = {'kemik': [[round(float(x), 4) for x in j] for j in J], 'boy': round(float(boy), 3), 'tel': kisi.tel, 'lod': [[len(l[0]), len(l[6])] for l in lod]}; h = json.dumps(kafa).encode(); h += b' ' * (-len(h) % 4); govde = b''
    for P_, N_, U_, B_, W_, C_, I_ in lod:
        w8 = np.round(W_ * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
        for d in (np.hstack([np.round(P_ * 15000).astype('<i2'), np.zeros((len(P_), 1), '<i2')]), np.hstack([np.round(N_ * 127).astype('i1'), C_[:, None].astype('i1')]), np.round(np.clip(U_, 0, 1) * 65535).astype('<u2'), B_.astype('u1'), w8.astype('u1'), I_.astype('<u2')): b = d.tobytes(); govde += b + b'\0' * (-len(b) % 4)
    open(f'{OUT}/k{no}.bin', 'wb').write(struct.pack('<I', len(h)) + h + govde); print('KISI', no, [x[1] // 3 for x in kafa['lod']], [x[0] for x in kafa['lod']], 'boy', kafa['boy'], flush=True)

if __name__ == '__main__':
    for no in ([int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 and sys.argv[3] != '-' else range(len(K))): uret(no)
