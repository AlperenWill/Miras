#!/usr/bin/env python3
"""Hezârfen Ahmed Çelebi canlandırması (2. kat video duvarı): oyunun insan modeli + tek tek tüylerden kanatlar, saydam zeminli Cycles görüntüsü.
Temsilîdir: dönemden kalma bir resmi yoktur; kıyafet ve kanat biçimi yorumdur.
Kullanım: python3 scripts/blender/galata_hezarfen.py <makehuman/data> CIKTI.png [genişlik] [örnek]   → sonra scripts/galata_hezarfen_paket.py"""
import os, sys
from math import cos, pi, radians, sin
A = sys.argv[1:]; OUT = os.path.abspath(A[1]); W = int(A[2]) if len(A) > 2 else 1792; SPP = int(A[3]) if len(A) > 3 else 96
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = [sys.argv[0], A[0], os.path.dirname(OUT)]
import bpy, numpy as np, galata_insan as G
from mathutils import Matrix, Quaternion, Vector
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rng = np.random.default_rng(1632)
ps, J, boy = G.kisi(4, dict(s='male', yas={'young': .7, 'old': .3}, kilo=0, kas=.3, boy=1.76, ust='kaban', alt='kumas', sac='kisa', sakal=1, biyik=1, yuz={'head/head-oval': .5, 'nose/nose-hump-incr': .5}))
B = lambda q: Vector((q[0], -q[2], q[1])); V = lambda *a: Vector(a)
ANA = [-1, 0, 1, 2, 3, 2, 2, 5, 6, 7, 8, 9, 10, 0, 0, 13, 14, 15, 16, 17, 18]

# ---- poz (gövde ekseninde: y baş yönü = uçuş yönü, -z sırt)
ax = lambda x=0, y=0, z=0: Quaternion((0, 1, 0), radians(y)) @ Quaternion((1, 0, 0), radians(x)) @ Quaternion((0, 0, 1), radians(z))
q = [Quaternion() for _ in J]; R = [Vector(j) for j in J]
don = lambda b, c, d: (R[c] - R[b]).normalized().rotation_difference(Vector(d).normalized())
q[0] = ax(8); q[1] = ax(0); q[2] = ax(-10); q[3] = ax(-26, 10); q[4] = ax(-44, 20)
for i, s in ((0, 1), (1, -1)):
    q[5 + i] = q[2]; q[7 + i] = don(7 + i, 9 + i, (s, .10, .06)); q[9 + i] = don(9 + i, 11 + i, (s, .30, .02)); q[11 + i] = q[9 + i]
    q[13 + i] = don(13 + i, 15 + i, (s * (.10 if i else .05), -1, -.05 if i else .10)); q[15 + i] = don(15 + i, 17 + i, (s * .05, -1, -.42 if i else -.16)); q[17 + i] = q[19 + i] = q[15 + i] @ ax(52)
p = [R[0].copy()]
for b in range(1, 21): p.append(p[ANA[b]] + q[ANA[b]] @ (R[b] - R[ANA[b]]))
M4 = np.array([np.hstack([np.array(q[b].to_matrix()), np.array(p[b] - q[b] @ R[b])[:, None]]) for b in range(21)]); mer = np.array(p[2])
# gövde → dünya: sola ve izleyiciye doğru uçar, yükselirken; yüzü ve kanat altı görünür
F = Vector((-.42, .66, .62)).normalized(); yan = F.cross(V(0, 1, 0)).normalized() * -1; ust = yan.cross(F) * -1; ust = ust if ust[1] > 0 else -ust; yat = Quaternion(F, radians(-9)); ust = yat @ ust
gx = F.cross(-ust); G3 = np.array(Matrix((gx, F, -ust)).transposed()); D = lambda P_: (np.asarray(P_, float) - mer) @ G3.T

def mat(ad, renk, puruz=.8, doku=0, olcek=30, ikinci=None, gecir=0, parla=.3):
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = puruz; b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Specular IOR Level'].default_value = parla
    if doku:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = olcek; n.inputs['Detail'].default_value = 6; c = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(c.outputs['Object'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .68; r.color_ramp.elements[0].color = (*(ikinci or [x * (1 - doku) for x in renk]), 1); r.color_ramp.elements[1].color = (*renk, 1); nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
        k = nt.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value = .25; k.inputs['Distance'].default_value = .004; nt.links.new(n.outputs['Fac'], k.inputs['Height']); nt.links.new(k.outputs['Normal'], b.inputs['Normal'])
    return m
def ag(ad, P_, F_, m, yum=0, renk=None):
    me = bpy.data.meshes.new(ad); me.from_pydata([B(v) for v in D(P_)], [], F_); me.update(); o = bpy.data.objects.new(ad, me); sc.collection.objects.link(o); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if renk is not None: a = me.attributes.new('renk', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.hstack([renk, np.ones((len(renk), 1))]).astype(np.float32).ravel())
    if yum: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = yum
    return o
def poz(P_, W_): W_ = W_ / W_.sum(1, keepdims=True); return np.einsum('vb,bij,vj->vi', W_, M4, np.hstack([P_, np.ones((len(P_), 1))]))
def boru(yol, r, n=10):
    P_, F_ = [], []; yol = [np.array(v, float) for v in yol]
    for i, c in enumerate(yol):
        t = yol[min(i + 1, len(yol) - 1)] - yol[max(i - 1, 0)]; t /= np.linalg.norm(t); a = np.cross(t, (0, 0, 1) if abs(t[2]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(t, a); rr = r(i / (len(yol) - 1)) if callable(r) else r
        P_ += [c + rr * (a * cos(2 * pi * k / n) + b * sin(2 * pi * k / n)) for k in range(n)]
    for i in range(len(yol) - 1): F_ += [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for k in range(n)]
    return P_, F_ + [list(range(n))[::-1], [(len(yol) - 1) * n + k for k in range(n)]]

# ---- kişi
MAL = {G.TEN: mat('ten', (.56, .30, .19), .5, .12, 40), G.SAC: mat('sac', (.035, .02, .012), .6, .5, 160), G.UST: mat('kaftan', (.40, .035, .03), .75, .45, 26), G.ALT: mat('salvar', (.035, .045, .085), .85, .4, 30), G.AYAK: mat('cizme', (.17, .075, .03), .5, .4, 40), G.SABIT: mat('sabit', (.6, .5, .4)), G.AKSAN: mat('aksan', (.55, .36, .10), .6, .4, 60)}
def goz_mat():
    m = bpy.data.materials.new('goz'); m.use_nodes = True; nt = m.node_tree; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .15; nt.links.new(a.outputs['Color'], b.inputs['Base Color']); return m
GOZ = goz_mat()
for k in ps:
    if k.tur in (G.TELEFON, G.CANTA): continue
    P_ = np.array(k.P); W_ = np.array(k.W)
    if k.tur == G.SABIT and k.ad.startswith('goz'): ag(k.ad, poz(P_, W_), k.F, GOZ, 1, np.array([np.clip(np.array(k.renk(tuple(v))) * .8, 0, 1) for v in P_])); continue
    o = ag(k.ad, poz(P_, W_), k.F, MAL[k.tur], 2 if k.tur in (G.TEN, G.UST, G.ALT) else 1)
# sarık: beyaz bez sarımları + kırmızı kavuk tepesi (baş kemiğine bağlı)
bas = lambda v: np.array(p[4] + q[4] @ (Vector(v) - R[4])); tepe = max(v[1] for k in ps if k.tur == G.SAC for v in k.P if abs(v[0]) < .05); kaf = J[4]; merkez = np.array([0, tepe - .030, kaf[2] + .004]); bez = mat('bez', (.80, .74, .62), .9, .22, 70)
for i in range(9):
    e = radians(-20 + i * 5 + rng.uniform(-5, 5)); f = rng.uniform(0, 6.28); r0 = .112 + .012 * sin(pi * i / 8); y = -.030 + i * .0115; yol = [bas(merkez + np.array([r0 * cos(t), y + .028 * sin(t + f) * sin(e) * 2, r0 * 1.12 * sin(t)])) for t in np.linspace(0, 2 * pi, 33)]; ag(f'sarik{i}', *boru(yol, lambda t: .0235), bez, 1)
P_, F_ = [], []
for i in range(8):
    t = i / 7; P_ += [bas(merkez + np.array([.088 * cos(t * pi / 2) * cos(a), .055 + .075 * sin(t * pi / 2), .096 * cos(t * pi / 2) * sin(a)])) for a in np.linspace(0, 2 * pi, 20, endpoint=False)]
    if i: F_ += [[(i - 1) * 20 + k, (i - 1) * 20 + (k + 1) % 20, i * 20 + (k + 1) % 20, i * 20 + k] for k in range(20)]
ag('kavuk', P_, F_, MAL[G.UST], 1)
# kuşak: belde geniş sarı-kırmızı sarım
ku = [k for k in ps if k.tur == G.UST][0]; Q = poz(np.array(ku.P), np.array(ku.W)); bel_y = J[1][1] + .03
for i in range(5):
    y = bel_y - .035 + i * .021; h = [v for v, r in zip(Q, ku.P) if abs(r[1] - y) < .02 and abs(r[0]) < .24]; h = np.array(h); c = h.mean(0); yol = []
    for a in np.linspace(0, 2 * pi, 37): d = np.array([cos(a), 0, sin(a)]); yol.append(c + d * (max((h - c) @ d) + .004) + np.array([0, .004 * sin(a * 3 + i), 0]))
    ag(f'kusak{i}', *boru(yol, .0145), MAL[G.AKSAN], 1)

# ---- kanatlar: kol boyunca ahşap omurga; uçma, ikinci ve örtü tüyleri
def tuy_mat():
    m = bpy.data.materials.new('tuy'); m.use_nodes = True; nt = m.node_tree; L = nt.links.new; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'renk'; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .62; b.inputs['Specular IOR Level'].default_value = .25; L(a.outputs['Color'], b.inputs['Base Color'])
    t = nt.nodes.new('ShaderNodeBsdfTranslucent'); L(a.outputs['Color'], t.inputs['Color']); x = nt.nodes.new('ShaderNodeMixShader'); x.inputs['Fac'].default_value = .46; L(b.outputs[0], x.inputs[1]); L(t.outputs[0], x.inputs[2]); L(x.outputs[0], nt.nodes['Material Output'].inputs['Surface']); return m
TUY = tuy_mat(); ahsap = mat('ahsap', (.20, .10, .045), .55, .5, 35); deri = mat('deri', (.10, .045, .02), .6, .4, 50)
kok = [np.array(p[7 + i]) for i in (0, 1)]
def on_kenar(i, t):
    s = 1 - 2 * i; x = .02 + 2.62 * t; return kok[i] + np.array([s * x, .10 + .62 * sin(min(t * 1.9, 1) * pi / 2) - .75 * max(0, t - .42) ** 1.35, -.10 - .34 * sin(t * pi * .62) + .10 * t])
def tuy(T, i, t, kat, boyu, en, aci, z, koyu):
    """Tek tüy: sap + içbükey iki kanat; uç yukarı kıvrılır. T: (nokta, yüz, renk) birikimi"""
    s = 1 - 2 * i; a = radians(aci); yon = np.array([s * sin(a), -cos(a), 0]); dik = np.array([s * cos(a), sin(a), 0]); o = on_kenar(i, t) + np.array([0, -.02 * kat, z]); P_, F_, C_ = T; n0 = len(P_); N = 14; kiv = rng.uniform(.7, 1.3); ton = rng.uniform(.88, 1.06); yirt = rng.uniform(.25, .95) if rng.random() < .3 else 9
    for k in range(N + 1):
        u = k / N; g = en * (min(1, .35 + 2.6 * u) if u < .3 else 1) * (1 - max(0, (u - .72) / .28) ** 2.2) ** .5 if u < 1 else .002; c = o + yon * boyu * u + np.array([0, 0, -.10 * kiv * boyu * u * u + .05 * boyu * u])
        cent = .72 if abs(u - yirt) < .06 else 1
        for j, e in enumerate((-1, -.5, 0, .5, 1)):
            P_.append(c + dik * g * e * (.72 if e < 0 else 1) * (cent if abs(e) == 1 else 1) + np.array([0, 0, .16 * en * e * e - (.006 if e == 0 else 0)]))
            uc = max(0, min(1, (u - koyu) / .22)); cz = 1 - .10 * (sin(u * 95 + abs(e) * 9) > .2); r = np.array([.80, .73, .60]) * (1 - uc) + np.array([.17, .10, .055]) * uc; C_.append(np.clip(r * ton * cz * (.72 if e == 0 else 1), 0, 1))
    F_ += [[n0 + k * 5 + j, n0 + k * 5 + j + 1, n0 + (k + 1) * 5 + j + 1, n0 + (k + 1) * 5 + j] for k in range(N) for j in range(4)]
for i in (0, 1):
    T = ([], [], [])
    for k in range(34):                                                                 # uçma ve ikinci tüyler
        t = .03 + .97 * k / 33; el = max(0, (t - .55) / .45); tuy(T, i, t, 0, .98 + .10 * sin(t * 3) + .62 * sin(el * pi * .62), .078 + .012 * el, -4 + 8 * t + 62 * el ** 1.25, .004 * (k % 2) + .015, .62 if t > .5 else .74)
    for kat, (n, b0, e0, zz, kk) in enumerate(((40, .60, .062, -.012, .78), (46, .36, .052, -.030, .9), (52, .20, .042, -.046, 1.2)), 1):
        for k in range(n): t = .02 + .97 * (k + rng.uniform(-.2, .2)) / (n - 1); t = min(max(t, .0), 1); el = max(0, (t - .6) / .4); tuy(T, i, t, kat, b0 * (1 + .25 * el) * rng.uniform(.93, 1.07), e0, -3 + 6 * t + 52 * el ** 1.3, zz + rng.uniform(-.003, .003), kk)
    for n, b0, e0, zz, kk in ((40, .52, .060, .030, .9), (46, .28, .050, .044, 1.2)):                 # kanat altı örtü tüyleri
        for k in range(n): t = min(max(.02 + .97 * (k + rng.uniform(-.2, .2)) / (n - 1), 0), 1); el = max(0, (t - .6) / .4); tuy(T, i, t, 1, b0 * (1 + .25 * el) * rng.uniform(.93, 1.07), e0, -3 + 6 * t + 52 * el ** 1.3, zz + rng.uniform(-.003, .003), kk)
    ag(f'tuy{i}', *T[:2], TUY, 1, np.array(T[2])); ag(f'omurga{i}', *boru([on_kenar(i, t) + np.array([0, .012, -.02]) for t in np.linspace(0, 1, 30)], lambda t: .026 - .016 * t), ahsap)
    for t in (.10, .20, .30):                                                           # kola bağlayan kayışlar
        c = on_kenar(i, t); kol = np.array(p[7 + i]) + (np.array(p[11 + i]) - np.array(p[7 + i])) * min(1, t * 3.1); o = (c + kol) / 2; d = c - kol; l = np.linalg.norm(d) / 2 + .055; d /= np.linalg.norm(d); e = np.cross(d, (1, 0, 0)); e /= np.linalg.norm(e); ag(f'kayis{i}{t}', *boru([o + d * l * cos(a) + e * .062 * sin(a) for a in np.linspace(0, 2 * pi, 25)], .009), deri)
    ag(f'destek{i}', *boru([np.array(p[2]) + np.array([(1 - 2 * i) * .06, .02, -.17]), on_kenar(i, .34) + np.array([0, -.04, -.01])], .012), ahsap)

# ---- ışık ve kamera (fon: güneş sağ arkada, alçakta)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = False; sc.cycles.sample_clamp_indirect = 3; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x, sc.render.resolution_y = W, round(W * 1040 / 1792)
if os.environ.get('CEKIRDEK'): sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ['CEKIRDEK'])
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.62, .70, .88, 1); bg.inputs[1].default_value = .62
def gunes(yon, e, renk, ac=2.5):
    L = bpy.data.lights.new('g', 'SUN'); L.energy = e; L.color = renk; L.angle = radians(ac); o = bpy.data.objects.new('g', L); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (-B(yon)).to_track_quat('-Z', 'Y')
gunes(V(.80, .34, -.10).normalized(), 5.2, (1, .74, .46)); gunes(V(-.45, .2, .9).normalized(), 2.0, (1, .86, .72), 25)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = radians(40); cam.location = B((1.72, .06, 6.0)); hed = B((1.72, -.10, 0)); cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = (hed - cam.location).to_track_quat('-Z', 'Y'); sc.camera = cam
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '16'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
