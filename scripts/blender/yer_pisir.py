#!/usr/bin/env python3
"""Bir yeri uçtan uca kurar: model → ışık haritası → arazi (köşe ışığı) → ağaçlar → yürüme haritası → kroki.
Çalıştırma: python scripts/blender/yer_pisir.py YER CALISMA DOKU [taslak|tam|nav]
  taslak: küçük ve hızlı ışık; tam: yayımlanacak ışık; nav: ışık haritasına dokunmaz (arazi, ağaç, yürüme haritası, kroki)
Yer dosyası: scripts/blender/yerler/<YER>.py. Verdikleri:
  BAS = (x, y, z, yaw)                      başlangıç; yürüme haritası buradan yayılır
  SINIR = [(x, z), …]                       oyuncunun çıkamayacağı çokgen
  model() → {ad: Builder}                   'uzak' ile başlayanlar köşe ışıklı, 'yok' ile başlayanlar görünmez duvar, ötekiler ışık haritalı
  isteğe bağlı: ISIK = {ad: (boyut, örnek)}, zemin(x, z) (numpy), renk(x, z, y, ny) → (r, g, b) doğrusal, ARAZI = dict(cx, cz, yari, R, n[, duz: ızgaranın yari içinde eşit aralıklı duran payı]), serp(r) → ağaç ve ot listesi,
  LAMBA = [(x, y, z, güç, renk, yarıçap)], GUNES = (yön, güç, renk), GOK = (renk, güç), TARAMA = [ad…], GECIR = {malzeme…}, KROKI = (x0, x1, z0, z1), ISIKGECER = {ad…}: ışığı kesmeyen parçalar (gergi örtü)"""
import bpy, gzip, importlib, json, math, os, random, struct, sys, time
from collections import deque
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yer_kit import *
AD, CAL, DOKU = sys.argv[1:4]; MOD = sys.argv[4] if len(sys.argv) > 4 else 'taslak'; OUT = f'{CAL}/{AD}'; os.makedirs(OUT, exist_ok=True); T0 = time.time(); de = lambda *a: print(f'[{time.time() - T0:.0f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 3; sc.cycles.sample_clamp_indirect = 4
Y = importlib.import_module('yerler.' + AD.replace('-', '_')); al = lambda k, v=None: getattr(Y, k, v)
gd, gg, gr = al('GUNES', ((-.45, .75, .5), 3.0, (1, .93, .82))); gd = V(*gd) / np.linalg.norm(gd); gokr, gokg = al('GOK', ((.80, .89, 1), .95)); lin = lambda h: np.array([((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)])

# ---- modeller
B = ayir(Y.model()); N = {ad: mesh(ad, b) for ad, b in B.items() if b.f}; de('model', {ad: sum(len(p.vertices) - 2 for p in o.data.polygons) for ad, o in N.items()})
for o in N.values():
    for m in o.data.materials:
        f = f"{DOKU}/{m.name}.webp"; f = f if os.path.exists(f) else f"{OUT}/{m.name[4:]}.webp" if m.name.startswith('img:') else ''
        if f and os.path.exists(f): t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f, check_existing=True); m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
        if m.name.startswith('isik-'): b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value = 0   # ışığı LAMBA verir; yüzlerce ışıyan üçgen pişirmeyi çok yavaşlatıyor
for ad in al('TARAMA', []):
    n0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{OUT}/{ad}.glb'); im = f'{OUT}/{ad}.png'
    for k, o in enumerate(q for q in set(bpy.data.objects) - n0 if q.type == 'MESH'):
        m = bpy.data.materials.new(ad); m.use_nodes = True; o.data.materials.clear(); o.data.materials.append(m); o.name = f'{ad}'; N[f'tarama:{ad}:{k}'] = o
        if os.path.exists(im): t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(im, check_existing=True); m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])

# ---- arazi: ortası sık, uzağı seyrek ızgara
AR = al('ARAZI'); zemin = al('zemin'); arazi = None
if AR:
    n = AR.get('n', 220); u = np.linspace(-1, 1, n + 1); dz = AR.get('duz'); w = (lambda t, a, R: a * t + (R - a) * np.abs(t) ** 4 * t) if not dz else (lambda t, a, R: a / dz * t + (R - a / dz) * np.sign(t) * np.maximum(0, (np.abs(t) - dz) / (1 - dz)) ** 4); X, Z = np.meshgrid(AR['cx'] + w(u, AR['yari'], AR['R']), AR['cz'] + w(u, AR['yari'], AR['R'])); H = zemin(X, Z).astype(float); e = 1.0; gx = (zemin(X + e, Z) - zemin(X - e, Z)) / 2; gz = (zemin(X, Z + e) - zemin(X, Z - e)) / 2; NY = 1 / np.sqrt(gx ** 2 + gz ** 2 + 1); NN = np.stack([-gx * NY, NY, -gz * NY], -1)
    P = np.stack([X, H - .025, Z], -1).reshape(-1, 3); I = np.arange((n + 1) * (n + 1)).reshape(n + 1, n + 1); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); kes = al('araziKes')
    FK = F[:0]; EK = np.zeros((0, 4), int); EA = np.zeros((0, 4)); RK = np.stack([np.broadcast_to(q, X.shape) for q in Y.renk(X, Z, H, NY)], -1).reshape(-1, 3)
    if kes:                                                                                  # kesik kenarındaki hücreler ~30 cm'ye bölünür: ızgara uzakta seyrek olduğundan kaba kesik yapıyla arazi arasında yarık bırakıyordu
        g = np.linspace(.04, .96, 7); c = P[F]; q = np.stack([kes(*((c[:, 0] * (1 - a) * (1 - b) + c[:, 1] * a * (1 - b) + c[:, 2] * a * b + c[:, 3] * (1 - a) * b)[:, [0, 2]]).T) for a in g for b in g], -1).reshape(n, n, -1); tam_ = q.all(-1); d = q.any(-1) & ~tam_; kar = d.copy()
        for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)): kar |= np.roll(d, (a, b), (0, 1))
        mx, mz = (np.clip(np.ceil(np.abs(np.diff(v)) / .3).astype(int), 1, 30) for v in (X[0], Z[:, 0])); yeni, V_id = [], {}; EK_, EA_ = [], []; N0 = len(P)
        def nokta(i, j, a, b):                                                               # a, b: hücre içindeki yer (satır, sütun); ortak kenarda aynı nokta
            if a in (0, 1) and b in (0, 1): return int(I[i + int(a), j + int(b)])
            k = (round(i + a, 6), round(j + b, 6))
            if k not in V_id: V_id[k] = N0 + len(EK_); EK_.append((I[i, j], I[i + 1, j], I[i + 1, j + 1], I[i, j + 1])); EA_.append(((1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b))
            return V_id[k]
        for i, j in zip(*np.nonzero(kar)):
            u_, v_ = mz[i], mx[j]; T_ = [[nokta(i, j, a / u_, b / v_) for b in range(v_ + 1)] for a in range(u_ + 1)]; yeni += [(T_[a][b], T_[a + 1][b], T_[a + 1][b + 1], T_[a][b + 1]) for a in range(u_) for b in range(v_)]
        al_ = d.copy()                                                                        # bölünmüş ve bölünmemiş hücrenin ortak kenarındaki kılcal aralık: altına 5 cm aşağıda kaba hücre
        for _ in range(2): al_ = np.max([np.roll(al_, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1)], 0)
        ALT = F[(al_ & ~q.any(-1)).ravel()]; kr = kar.ravel(); F = np.concatenate([F[~kr], np.array(yeni, int).reshape(-1, 4)])
        if EK_: EK, EA = np.array(EK_), np.array(EA_); ek = lambda A: np.concatenate([A, (A[EK] * EA[:, :, None]).sum(1)]); P, RK = ek(P), ek(RK)
        c = P[F].mean(1); m = kes(c[:, 0], c[:, 2]); F, FK = F[~m], F[m]
    me = bpy.data.meshes.new('arazi'); me.from_pydata([(p[0], -p[2], p[1]) for p in P], [], F.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(F)); arazi = bpy.data.objects.new('arazi', me); sc.collection.objects.link(arazi); me.materials.append(gy.material(AR.get('mal', 'cim')))

# ---- ışın ağacı: bütün üçgenler, three.js ekseninde
V_, F_, M_, off = [], [], [], 0; adlar = []; GECIR = al('GECIR', set()) | {'isik-sari', 'isik-beyaz'}
def ekle_bvh(V3_, F3, mi):
    global off
    V_.append(V3_); F_.extend((F3 + off).tolist()); M_.extend(mi); off += len(V3_)
for ad, o in N.items():
    me = o.data; me.calc_loop_triangles(); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); mw = np.array(o.matrix_world); v = v @ mw[:3, :3].T + mw[:3, 3]; v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], -1); t = np.empty(len(me.loop_triangles) * 3, np.int64); me.loop_triangles.foreach_get('vertices', t); mt = np.empty(len(me.loop_triangles), np.int64); me.loop_triangles.foreach_get('material_index', mt); names = [m.name for m in me.materials]; t = t.reshape(-1, 3); ok = np.array([names[k] not in GECIR for k in mt], bool) if len(mt) else np.zeros(0, bool); ekle_bvh(v, t[ok], [names[k] for k in mt[ok]])
if arazi: T3 = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); ekle_bvh(P, T3, ['arazi'] * len(T3))
VV = np.concatenate(V_); BV = BVHTree.FromPolygons([tuple(p) for p in VV], F_, all_triangles=True); ray = BV.ray_cast; de('ışın ağacı', len(F_))
def kesik_tabani():
    """Arazinin kesildiği yerde modelin en alt yüzünün hemen altına toprak taban, kesik kenarına dik toprak yüzü: taramadaki ve yapı kenarındaki boşluktan gökyüzü görünmez.
    Işın ağacına girmez; yürüme haritasını ve ışığı değiştirmez. Yerin etekDip(x, z) işlevi, dik yüzün altındaki odanın içine girmemesi için ineceği en alçak kotu verir."""
    ince = np.unique(FK[FK >= len(P) - len(EK)]) - (len(P) - len(EK)); k = np.unique(np.r_[FK.ravel(), EK[ince].ravel()]); A = np.full(len(P), np.nan)
    KN = np.concatenate([np.array([(f[a], f[b]) for f in FK for a in range(4) for b in range(4) if a != b])] + [np.stack([EK[ince, c], ince + len(P) - len(EK)], 1) for c in range(4)])
    for i in k:
        h = BV.ray_cast(Vector((P[i, 0] + .003, -60, P[i, 2] + .003)), Vector((0, 1, 0)))
        if h[0] is not None and h[0].y < P[i, 1] + 30: A[i] = h[0].y
    def enaz(Q): W = np.where(np.isnan(Q), np.inf, Q); W2 = W.copy(); np.minimum.at(W2, KN[:, 0], W[KN[:, 1]]); return np.where(np.isinf(W2), np.nan, W2)
    for _ in range(200):                                                                     # taramadaki deliğin altı: çevresindeki en alçak yüzden
        q = np.isnan(A[k])
        if not q.any(): break
        A[k] = np.where(q, enaz(A)[k], A[k])
    A = np.minimum(np.nan_to_num(enaz(enaz(A)), nan=1e9), P[:, 1] - .05) - .12; A[len(P) - len(EK):] = (A[EK] * EA).sum(1)      # ince noktalar kaba köşelerin arasında: ortak kenarda aralık kalmaz
    E = {(f[a], f[(a + 1) % 4]) for f in F for a in range(4)}
    V2, F2 = [], []; ed = al('etekDip')
    def koy(L): F2.append(list(range(len(V2), len(V2) + 4))); V2.extend(L)
    for f in FK: koy([(P[i, 0], A[i], P[i, 2]) for i in f])
    for f in FK:
        for a, b in zip(f, np.roll(f, -1)):
            if (b, a) in E:
                dp = ed((P[a, 0] + P[b, 0]) / 2, (P[a, 2] + P[b, 2]) / 2) if ed else -99; al_ = {i: min(P[i, 1], max(A[i], dp)) for i in (a, b)}
                for t0, t1 in zip(np.linspace(0, 1, 4), np.linspace(0, 1, 4)[1:]): koy([(P[i, 0], P[i, 1] + (al_[i] - P[i, 1]) * t, P[i, 2]) for i, t in ((a, t0), (b, t0), (b, t1), (a, t1))])
    return np.array(V2), F2
YR = [(cos(a) * s, c, sin(a) * s) for c, s, k in ((.92, .39, 3), (.6, .8, 5), (.25, .97, 4)) for a in [i / k * 2 * pi + c * 5 for i in range(k)]]
def koseisik(p, n, ao=True, uz=60):
    """Bir noktadaki ışık (doğrusal rgb): gök × açıklık + güneş × görünürlük"""
    o = Vector(p) + Vector(n) * .12; ac = top = 0.
    if ao:
        for d in YR:
            k = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]
            if k > 0: top += k; ac += k * (ray(o, Vector(d), uz)[0] is None)
        ac = ac / top if top else .3
    else: ac = 1
    g = max(0, float(np.dot(gd, n))); g = g * (ray(o, Vector(gd), 400)[0] is None) if g > 0 and ao else g
    return np.array(gokr) * gokg * (.25 + .75 * ac) * .8 + np.array(gr) * gg / pi * g
poz = al('POZ', .92)
def yaz_renk(me, C):   # doğrusal köşe rengi (glTF COLOR_0)
    a = me.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype(np.float32).ravel()); me.color_attributes.active_color = a
if arazi:
    yk = AR.get('isik', AR['yari'] * 1.3); L = np.empty((len(P), 3)); NF = NN.reshape(-1, 3)
    for i, (p, m) in enumerate(zip(P, NF)): L[i] = koseisik(p, m, abs(p[0] - AR['cx']) < yk and abs(p[2] - AR['cz']) < yk)
    L[len(NF):] = (L[EK] * EA[:, :, None]).sum(1)
    dk = al('arazi_golge'); L = L * dk(P[:, 0], P[:, 2])[:, None] if dk else L; yaz_renk(arazi.data, np.clip(RK * L ** .85 * poz, 0, 1.5)); uv = arazi.data.uv_layers.new(name='UVMap'); li = np.empty(len(arazi.data.loops), np.int64); arazi.data.loops.foreach_get('vertex_index', li); ol = gy.TILE.get(AR.get('mal', 'cim'), 3); uv.data.foreach_set('uv', (P[li][:, [0, 2]] / ol).astype(np.float32).ravel()); de('arazi ışığı', len(P))
    if len(FK):
        V2, F2 = kesik_tabani(); m2 = bpy.data.meshes.new('arazi-taban'); m2.from_pydata([(p[0], -p[2], p[1]) for p in V2], [], F2); tm, tr_ = al('TABAN', ('toprak', '#86848e')); m2.materials.append(gy.material(tm)); ol = gy.TILE.get(tm, 3); c = np.array(linr(tr_))[None] * (.5 + .1 * np.sin(V2[:, 0] * 1.7 + V2[:, 1]) * np.sin(V2[:, 2] * 1.9 - V2[:, 1]))[:, None]
        yaz_renk(m2, np.clip(c, 0, 1)); uv = m2.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', ((V2[:, [0, 2]] + V2[:, 1:2] * [.7, .71])[np.array(F2).ravel()] / ol).astype(np.float32).ravel()); m2.update(); o2 = bpy.data.objects.new('arazi-taban', m2); sc.collection.objects.link(o2)
        bpy.ops.object.select_all(action='DESELECT'); o2.select_set(True); arazi.select_set(True); bpy.context.view_layer.objects.active = arazi; m3 = bpy.data.meshes.new('arazi-alt'); q = ALT.ravel(); m3.from_pydata([(P[i, 0], -P[i, 2], P[i, 1] - .05) for i in q], [], np.arange(len(q)).reshape(-1, 4).tolist()); m3.materials.append(arazi.data.materials[0]); yaz_renk(m3, np.clip(RK * L ** .85 * poz, 0, 1.5)[q]); m3.uv_layers.new(name='UVMap').data.foreach_set('uv', (P[q][:, [0, 2]] / gy.TILE.get(AR.get('mal', 'cim'), 3)).astype(np.float32).ravel()); o3 = bpy.data.objects.new('arazi-alt', m3); sc.collection.objects.link(o3); o3.select_set(True)
        bpy.ops.object.join(); de('kesik tabanı', len(F2), 'alt', len(ALT))
def uzakisik(o):
    """Uzak yapılar: köşe başına ışık × malzeme rengi yok (doku oyunda çarpılır)"""
    me = o.data; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.edge_split(type='EDGE'); bpy.ops.object.mode_set(mode='OBJECT'); C = np.empty((len(me.vertices), 3)); on = {}
    for pl in me.polygons:
        nn = pl.normal; nn = (nn.x, nn.z, -nn.y); c = pl.center
        for vi in pl.vertices:
            q = me.vertices[vi].co; q = q + (c - q) * .08; C[vi] = koseisik((q.x, q.z, -q.y), nn, True, 25)
    if o.name in al('ISIKGECER', ()):
        for v, k in zip(me.vertices, C): k[:] = 1.05 if v.normal.z > 0 else .82   # gergi örtü ışığı geçirir: altı da aydınlık
    yaz_renk(me, np.clip(C ** .85 * poz, 0, 1.8))
def disa(o, f):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.export_scene.gltf(filepath=f'{OUT}/{f}.glb', use_selection=True, export_format='GLB', export_yup=True, export_materials='EXPORT', export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_image_format='NONE')
if arazi: disa(arazi, 'arazi'); de('arazi yazıldı')
for ad in [a for a in N if a.startswith('uzak')]: uzakisik(N[ad]); disa(N[ad], ad); de(ad, 'yazıldı')

# ---- ağaç ve otlar: (tür, x, z, boy, parlaklık[, y])
if hasattr(Y, 'serp'):
    r = random.Random(5); A, O = [], []; NF = None
    for q in Y.serp(r) if MOD != 'bak' else ():
        t, x, z, h, b = q[:5]; y = q[5] if len(q) > 5 else float(zemin(np.array(x), np.array(z))); yakin = AR and abs(x - AR['cx']) < AR['yari'] * 1.5 and abs(z - AR['cz']) < AR['yari'] * 1.5
        if yakin and ray(Vector((x, y + .6 + h * .3, z)), Vector(gd), 200)[0] is not None: b *= .62
        (O if isinstance(t, str) else A).append((x, y, z, h, {'egrelti': 0, 'ot': 1, 'kuruot': 2, 'cicek': 3}[t] if isinstance(t, str) else t, b))
    with open(f'{OUT}/serp.bin', 'wb') as f: f.write(struct.pack('<II', len(A), len(O))); f.write(np.array(A, '<f4').reshape(-1, 6).tobytes()); f.write(np.array(O, '<f4').reshape(-1, 6).tobytes())
    de('serpme', len(A), len(O))

# ---- yürüme haritası: başlangıçtan yayılarak yalnız ulaşılan yerler
ADIM, YC, BOY = al('ADIM', .2), al('YARICAP', .27), 1.72; YASAK = al('YASAK', set()) | {'su', 'deniz', 'cam'}; SN = al('SINIR'); sx, sy, sz, syaw = Y.BAS; bx, bz = [p[0] for p in SN], [p[1] for p in SN]; x0, z0 = min(bx), min(bz); GW, GH = int((max(bx) - x0) / ADIM) + 1, int((max(bz) - z0) / ADIM) + 1
gxs, gzs = np.meshgrid(x0 + (np.arange(GW) + .5) * ADIM, z0 + (np.arange(GH) + .5) * ADIM); ici = np.zeros((GH, GW), bool)
for (a, b), (c, d) in zip(SN, SN[1:] + SN[:1]):
    if b != d: ici ^= ((b > gzs) != (d > gzs)) & (gxs < (c - a) * (gzs - b) / (d - b) + a)
YON = [Vector((cos(a), 0, sin(a))) for a in [i / 8 * 2 * pi for i in range(8)]]; ASAGI, YUKARI = Vector((0, -1, 0)), Vector((0, 1, 0)); bak = {}; EG = al('EGIM', .62)
def zem(x, z, y, iz=.62, a=1.3):
    h = ray(Vector((x, y + iz, z)), ASAGI, a)
    if h[0] is None or abs(h[1].y) < EG or M_[h[2]] in YASAK: return None
    yy = h[0].y
    if ray(Vector((x, yy + .5, z)), YUKARI, BOY - .5)[0] is not None: return None
    for q in (.5, 1.25):
        o = Vector((x, yy + q, z))
        for d in YON:
            if ray(o, d, YC)[0] is not None: return None
    return yy
def hucre(x, z): return int((x - x0) / ADIM), int((z - z0) / ADIM)
kat = {}; ci, cj = hucre(sx, sz); y = None
for di, dj in sorted(((i, j) for i in range(-4, 5) for j in range(-4, 5)), key=lambda q: q[0] ** 2 + q[1] ** 2):
    y = zem(x0 + (ci + di + .5) * ADIM, z0 + (cj + dj + .5) * ADIM, sy, 1.2, 3)
    if y is not None: ci += di; cj += dj; break
assert y is not None, 'başlangıç yürünebilir değil'
kat[ci, cj] = [y]; q = deque([(ci, cj, y)]); say = 1
while q:
    i, j, y = q.popleft()
    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        a, b = i + di, j + dj
        if not (0 <= a < GW and 0 <= b < GH and ici[b, a]): continue
        K = kat.get((a, b)); 
        if K and any(abs(k - y) < .75 for k in K): continue
        yy = zem(x0 + (a + .5) * ADIM, z0 + (b + .5) * ADIM, y)
        if yy is None or abs(yy - y) > .46 or (K and any(abs(k - yy) < .75 for k in K)): continue
        kat.setdefault((a, b), []).append(yy); q.append((a, b, yy)); say += 1
    if say > (400 if MOD == 'bak' else 900000): break
for nk in filter(None, os.environ.get('NAVBAK', '').split()):   # tıkanık yeri bulmak için: NAVBAK="x,z,y …" zemini, tavanı ve yandaki engeli yazar
    x, z, y = map(float, nk.split(',')); h = ray(Vector((x, y + .62, z)), ASAGI, 3); u = ray(Vector((x, y + .5, z)), YUKARI, 3)
    print('NAVBAK', nk, 'zemin', h[0] and (round(h[0].y, 2), round(h[1].y, 2), M_[h[2]]), 'üst', u[0] and (round(u[0].y, 2), M_[u[2]]), 'yan', [(k, round(g[3], 2), M_[g[2]]) for k in (.5, 1.25) for d in YON for g in [ray(Vector((x, y + k, z)), d, YC)] if g[0] is not None], 'yürünür', zem(x, z, y), 'ağda', [round(v, 2) for v in kat.get(hucre(x, z), [])])
KM = max(len(v) for v in kat.values()); i0, i1, j0, j1 = min(k[0] for k in kat), max(k[0] for k in kat), min(k[1] for k in kat), max(k[1] for k in kat); GW2, GH2 = i1 - i0 + 1, j1 - j0 + 1; Hh = np.full((KM, GH2, GW2), -32768, np.int16)
for (i, j), v in kat.items():
    for k, y in enumerate(sorted(v)): Hh[k, j - j0, i - i0] = round(y * 100)
bas = json.dumps(dict(x0=round(x0 + i0 * ADIM, 3), z0=round(z0 + j0 * ADIM, 3), w=GW2, h=GH2, s=ADIM, k=KM)).encode(); 
with open(f'{OUT}/nav.bin', 'wb') as f: f.write(gzip.compress(struct.pack('<I', len(bas)) + bas + Hh.tobytes(), 9))
de('yürüme', say, 'hücre', KM, 'kat', os.path.getsize(f'{OUT}/nav.bin') // 1024, 'KB', 'alan m²', round(say * ADIM ** 2))
for ad, x, y_, z in al('DURAK', []):
    i, j = hucre(x, z); ok = any(abs(k - y_) < 1.6 for a in range(-4, 5) for b in range(-4, 5) for k in kat.get((i + a, j + b), [])); ok or print('!! ulaşılamıyor', ad, (x, y_, z))

# ---- kroki: üstten bakış, yürünen yerler açık renk
X0, X1, Z0, Z1 = al('KROKI') or (x0 + i0 * ADIM - 6, x0 + i1 * ADIM + 6, z0 + j0 * ADIM - 6, z0 + j1 * ADIM + 6); KW = 380; KH = int(KW * (Z1 - Z0) / (X1 - X0)); IM = np.empty((KH, KW, 3)); MR = {}; tav = al('TAVAN', 400); GOL = np.ones((KH, KW)); YUR = np.zeros((KH, KW), bool); AZ = []   # AZ: arazi pikselleri, renkleri sonda topluca okunur
for b in range(KH if MOD != 'bak' else 0):
    for a in range(KW):
        x, z = X0 + (a + .5) / KW * (X1 - X0), Z0 + (b + .5) / KH * (Z1 - Z0); h = ray(Vector((x, tav, z)), ASAGI, 1500)
        if h[0] is None: IM[b, a] = (.62, .66, .56); continue
        m = M_[h[2]]; nn = h[1] if h[1].y > 0 else -h[1]
        if m == 'arazi': AZ.append((b, a, x, z, h[0].y, nn.y)); c = 0
        else:
            if m not in MR: bc = bpy.data.materials[m].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value; MR[m] = np.array(bc[:3]) ** (1 / 2.2) * .8 + .15
            c = MR[m]
        IM[b, a] = c; GOL[b, a] = .55 + .55 * max(0, nn.x * gd[0] + nn.y * gd[1] + nn.z * gd[2]); YUR[b, a] = hucre(x, z) in kat
if AZ: q = np.array(AZ); IM[q[:, 0].astype(int), q[:, 1].astype(int)] = np.stack([np.broadcast_to(np.asarray(v, float), len(q)) for v in Y.renk(q[:, 2], q[:, 3], q[:, 4], q[:, 5])], 1) ** (1 / 2.2) * .75 + .22
IM *= GOL[..., None]; IM = np.where(YUR[..., None], IM * .3 + np.array([.96, .92, .82]) * .7, IM)
np.save(f'{OUT}/kroki.npy', np.clip(IM, 0, 1)); isikli = [ad for ad in N if not ad.startswith(('uzak', 'yok', 'tarama:'))]
json.dump(dict(bas=[round(float(v), 3) for v in (sx, kat[ci, cj][0], sz, syaw)], kroki=[X0, X1, Z0, Z1], isikli=isikli, uzak=[a for a in N if a.startswith('uzak')], arazi=bool(arazi), tarama=list(al('TARAMA', [])), detay=list(al('TARAMA_DETAY', [])), serp=hasattr(Y, 'serp'), tarama_renk=al('TARAMA_RENK', {}), tarama_acik=al('TARAMA_ACIK', 0), gunes=[round(float(v), 4) for v in gd]), open(f'{OUT}/yer.json', 'w')); de('kroki')
if MOD == 'nav': sys.exit()

# ---- ışık haritaları
def yerlestir(me, SIZE):
    """Işık haritasındaki adaları yeniden dizer. Kiremit, çıta gibi küçük ya da ince yüzler 4×4 piksellik birer gözeye iner; kalan alan duvarlara metre başına eşit pikselle dağılır.
    Döner: ada numarası haritası (yer_paket.py yumuşatmayı ada sınırında keser) ve küçük gözelerin pişirme sonrası UV'si"""
    n = len(me.loops); uv = np.empty(n * 2, np.float32); lay = me.uv_layers['isik'].data; lay.foreach_get('uv', uv); uv = uv.reshape(-1, 2); vi = np.empty(n, np.int64); me.loops.foreach_get('vertex_index', vi); nf = len(me.polygons); bas = np.empty(nf, np.int64); me.polygons.foreach_get('loop_start', bas); top = np.empty(nf, np.int64); me.polygons.foreach_get('loop_total', top); al3 = np.empty(nf); me.polygons.foreach_get('area', al3); yuz = np.repeat(np.arange(nf), top)
    k = np.unique(np.stack([vi, uv[:, 0].view(np.int32), uv[:, 1].view(np.int32)], 1), axis=0, return_inverse=True)[1].ravel(); ada = np.arange(nf)
    while True:   # köşesi ve UV'si ortak yüzler aynı ada
        e = np.full(k.max() + 1, nf); np.minimum.at(e, k, ada[yuz]); y = ada.copy(); np.minimum.at(y, yuz, e[k]); y = y[y]
        if (y == ada).all(): break
        ada = y
    ada = np.unique(ada, return_inverse=True)[1]; N_ = ada.max() + 1; la = ada[yuz]
    U = uv.astype(float); sir = bas[yuz] + (np.arange(n) - bas[yuz] + 1) % top[yuz]; auv = np.abs(np.bincount(yuz, U[:, 0] * U[sir, 1] - U[sir, 0] * U[:, 1])) / 2; A3, AU = np.bincount(ada, al3), np.bincount(ada, auv); lo = np.full((N_, 2), 9.); hi = -lo; np.minimum.at(lo, la, U); np.maximum.at(hi, la, U); wh = (hi - lo) * np.where(AU > 1e-14, np.sqrt(A3 / np.maximum(AU, 1e-14)), 0)[:, None]
    # aynı düzlemde birbirine değen adalar (pencerelerin böldüğü duvar) tek ada olur: aralarında ışık farkı, leke kalmaz
    nv = len(me.vertices); X = np.empty(nv * 3); me.vertices.foreach_get('co', X); X = X.reshape(-1, 3)[vi]; fn = np.empty(nf * 3); me.polygons.foreach_get('normal', fn); fn = fn.reshape(-1, 3); nn = np.stack([np.bincount(ada, fn[:, c] * al3) for c in range(3)], 1); bo = np.linalg.norm(nn, axis=1); nn /= np.maximum(bo, 1e-12)[:, None]; duz = (bo > .9998 * A3) & (wh.max(1) > .3) & (A3 > 1e-3)
    ilk = np.unique(la, return_index=True)[1]; sab = (nn * X[ilk]).sum(1); I = np.where(duz)[0]; an = np.unique(np.concatenate([np.round(nn[I] * 400), np.round(sab[I] * 300)[:, None]], 1), axis=0, return_inverse=True)[1].ravel(); T_ = np.stack([-nn[:, 1], nn[:, 0], np.zeros(N_)], 1); bo = np.linalg.norm(T_, axis=1); yat = bo < .02; e = X[np.minimum(ilk + 1, n - 1)] - X[ilk]; T_[yat] = e[yat]; T_ /= np.maximum(np.linalg.norm(T_, axis=1), 1e-9)[:, None]; grup = np.arange(N_); G2 = np.zeros((n, 2)); o = np.argsort(an, kind='stable'); par = np.split(I[o], np.flatnonzero(np.diff(an[o])) + 1); sira = np.argsort(la, kind='stable'); b0 = np.searchsorted(la[sira], np.arange(N_)); b1 = np.searchsorted(la[sira], np.arange(N_), 'right'); mal = lambda q: ((q * 8 + 6).prod(-1))
    for g in par:
        if len(g) < 2 or len(g) > 4000: continue
        t = T_[g[0]]; bt = np.cross(nn[g[0]], t); L = [sira[b0[i]:b1[i]] for i in g]; q = np.concatenate(L); uy = np.array([len(l) for l in L]); c2 = np.stack([X[q] @ t, X[q] @ bt], 1); bs = np.cumsum(uy) - uy; l2, h2 = np.minimum.reduceat(c2, bs), np.maximum.reduceat(c2, bs); et = np.arange(len(g)); deg = ((l2[:, None] <= h2[None] + .004) & (l2[None] <= h2[:, None] + .004)).all(-1)
        while True:
            y = np.where(deg, et[None], len(g)).min(1)
            if (y == et).all(): break
            et = y
        for c in np.unique(et):
            m = et == c
            if m.sum() > 1 and mal(h2[m].max(0) - l2[m].min(0)) <= 1.15 * mal(wh[g[m]]).sum(): grup[g[m]] = g[m][0]; mm = np.repeat(m, uy); G2[q[mm]] = c2[mm]
    say = np.bincount(grup, minlength=N_); bir = say[grup] > 1; U[bir[la]] = G2[bir[la]]; ada, la = grup[ada], grup[la]; ada = np.unique(ada, return_inverse=True)[1]; la = ada[yuz]; ilk = np.unique(la, return_index=True)[1]; N_, wh, bir = ada.max() + 1, wh[np.unique(grup)], bir[np.unique(grup)]; lo = np.full((N_, 2), 9e9); hi = -lo; np.minimum.at(lo, la, U); np.maximum.at(hi, la, U); wh[bir] = (hi - lo)[bir]; cev = wh[:, 1] > wh[:, 0]; wh[cev] = wh[cev][:, ::-1]
    def dene(s):
        kc = (wh[:, 0] * s <= 3) | (wh[:, 1] * s <= 2) & (wh[:, 0] * s <= 20); I = np.where(~kc)[0]; W = np.minimum(np.maximum(2, 2 * np.ceil(wh[I] * s / 2)), SIZE - 4).astype(int) + 4; o = np.lexsort((-W[:, 0], -W[:, 1])); I, W = I[o], W[o]; yer = np.zeros((N_, 2), int); x = y = h = 0
        for i, (w_, h_) in zip(I.tolist(), W.tolist()):
            if x + w_ > SIZE: y += h; x = h = 0
            h = max(h, h_); yer[i] = x, y; x += w_
        y += h; J_ = np.where(kc)[0]; g = SIZE // 4; q = np.arange(len(J_)); yer[J_] = np.stack([q % g * 4, y + q // g * 4], 1); return (y + -(-len(J_) // g) * 4 <= SIZE), kc, yer
    a, b = .2, 128.
    for _ in range(16):
        s = math.sqrt(a * b); a, b = (s, b) if dene(s)[0] else (a, s)
    tam, kc, yer = dene(a); assert tam, 'adalar haritaya sığmadı'
    boy = np.where(kc[:, None], 3., np.minimum(np.maximum(2, 2 * np.ceil(wh * a / 2)), SIZE - 4)); O = yer + np.where(kc, .5, 2.)[:, None]; t = (U - lo[la]) / np.maximum(hi - lo, 1e-12)[la]; t[cev[la]] = t[cev[la]][:, ::-1]; Q = (O[la] + t * boy[la]) / SIZE; son = np.where(kc[la][:, None], (yer[la] + 1 + t * 2) / SIZE, Q); lay.foreach_set('uv', Q.astype(np.float32).ravel()); H = np.zeros((SIZE, SIZE), np.int32)
    for i, ((x, y), (w_, h_)) in enumerate(zip(yer.tolist(), np.where(kc[:, None], 4, boy + 4).astype(int).tolist())): H[y:y + h_, x:x + w_] = i + 1
    return H[::-1], son.astype(np.float32).ravel(), (N_, int(kc.sum()), round(a, 1))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (*gokr, 1); bg.inputs[1].default_value = gokg
l = bpy.data.lights.new('g', 'SUN'); l.energy = gg; l.color = gr; l.angle = .03; o = bpy.data.objects.new('g', l); sc.collection.objects.link(o); o.rotation_euler = Vector((-gd[0], gd[2], -gd[1])).to_track_quat('-Z', 'Y').to_euler()
for x, y, z, e, c, rr in al('LAMBA', []): d = bpy.data.lights.new('i', 'POINT'); d.energy = e; d.color = c; d.shadow_soft_size = rr; o = bpy.data.objects.new('i', d); o.location = (x, -z, y); sc.collection.objects.link(o)
for ad in N:
    if ad.startswith('yok') or ad in al('ISIKGECER', ()): N[ad].hide_render = True
if MOD == 'bak':   # ışık pişmeden önizleme: sys.argv[5] = 'ad:x,z,yaw,pitch[,y]' boşlukla ayrılmış; OUT/bak-<ad>.png
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .1; sc.render.resolution_x, sc.render.resolution_y = 640, 420; sc.cycles.samples = 14; sc.cycles.max_bounces = 3; sc.render.image_settings.file_format = 'PNG'; cd = bpy.data.cameras.new('k'); cd.angle = math.radians(78); cd.clip_end = 5000; ko = bpy.data.objects.new('k', cd); sc.collection.objects.link(ko); sc.camera = ko
    for m in bpy.data.materials:
        if m.name.startswith('isik-') and m.use_nodes: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2
    for v in sys.argv[5].split():
        ad, k = v.split(':'); k = [float(q) for q in k.split(',')]; x, z, yaw, pit = k[:4]; y = (k[4] if len(k) > 4 else float(Y.zemin(np.array(x), np.array(z)))) + 1.62; ko.location = (x, -z, y); ko.rotation_euler = (math.pi / 2 + pit, 0, yaw); sc.render.filepath = f'{OUT}/bak-{ad}.png'; bpy.ops.render.render(write_still=True); de(ad)
    sys.exit()
SEC = sys.argv[5].split(',') if len(sys.argv) > 5 else None
for ad in isikli:
    if SEC and ad not in SEC: continue
    SIZE, SPP = al('ISIK', {}).get(ad, (2048, 48)); SIZE, SPP = (SIZE // 2, 8) if MOD == 'taslak' else (min(SIZE, 2304), 16); o = N[ad]; o.data.uv_layers.new(name='isik'); o.data.uv_layers['isik'].active = True; bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=1.5 / SIZE, area_weight=0, correct_aspect=False, scale_to_bounds=False, rotate_method='AXIS_ALIGNED'); bpy.ops.object.mode_set(mode='OBJECT'); H, son, bilgi = yerlestir(o.data, SIZE); np.save(f'{OUT}/{ad}-ada.npy', H); de(ad, 'uv: ada, küçük, piksel/m', *bilgi)
    img = bpy.data.images.new('isik', SIZE, SIZE, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'; TN = []
    for m in o.data.materials: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t; t.select = True; TN.append((m, t))
    sc.cycles.use_light_tree = getattr(Y, 'ISIK_AGACI', True)   # False: duvarın hemen arkasındaki lamba odada benek bırakmasın
    sc.cycles.samples = SPP; sc.render.bake.margin = 4; sc.render.bake.use_pass_color = False; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); px = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(SIZE, SIZE, 4)[::-1, :, :3]; np.save(f'{OUT}/{ad}-ham.npy', px.astype(np.float16)); d = px[px.sum(-1) > 0]; de(ad, 'ışık ort', d.mean(0).round(2), 'dolu', round(len(d) / SIZE ** 2, 2))
    for m, t in TN: m.node_tree.nodes.remove(t)
    o.data.uv_layers['isik'].data.foreach_set('uv', son); disa(o, ad); bpy.data.images.remove(img)
de('bitti')
