#!/usr/bin/env python3
"""Sümela taramasını (GeopilotXYZ, CC BY 4.0) oyuna hazırlar: metreye çevirir, restorasyon brandalarını ve Blender'da yeniden modellenen avlu bölümünü
çıkarır, üçgen sayısını düşürür, dokuyu yeni bir atlasa pişirir.
Çalıştırma: python scripts/blender/sumela_tarama.py sumela_manastiri.glb CIKTI_KLASORU
Çıktı: tarama-yakin.glb + tarama-yakin.png (cephe, teraslar, alt kaya), tarama-uzak.glb + .png (üst kaya), derinlik.npy (önden derinlik, komşu kayalık için)
Oyun koordinatı: x sağa, y yukarı (avlu = 0), z vadiye. Ölçek 1 birim = 5,2 m: kat aralığı ~3 m olacak biçimde kestirildi (ölçülmüş değer değil)."""
import bpy, math, sys, os
import numpy as np
from mathutils import Matrix
SRC, OUT = sys.argv[1], sys.argv[2]; K = 5.2; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active = obs[0]
if len(obs) > 1: bpy.ops.object.join()
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); src = bpy.context.view_layer.objects.active
src.data.transform(Matrix.Translation((0, 7 * K, 2.05 * K)) @ Matrix.Scale(K, 4) @ src.matrix_world); src.matrix_world = Matrix.Identity(4); me = src.data
img = next(n.image for n in me.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'); W, H = img.size; px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)[::4, ::4, :3]

nv, nl = len(me.vertices), len(me.loops); V = np.empty(nv * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); G = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)     # oyun: x, y, z
T = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', T); T = T.reshape(-1, 3); U = np.empty(nl * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 3, 2).mean(1) % 1
_, ilk, es = np.unique(np.round(V * 500).astype(np.int64), axis=0, return_index=True, return_inverse=True); es = es.ravel(); TB = ilk[es][T]      # doku dikişlerinde bölünmüş köşeler tek köşe olsun
C = G[T].mean(1); col = px[(U[:, 1] * (px.shape[0] - 1)).astype(int), (U[:, 0] * (px.shape[1] - 1)).astype(int)]; col = np.where(col <= .0031308, col * 12.92, 1.055 * np.clip(col, 0, None) ** (1 / 2.4) - .055); r, g, b = col.T; x, y, z = C.T
def inside(P):
    m = np.zeros(len(C), bool)
    for (x0, z0), (x1, z1) in zip(P, P[1:] + P[:1]):
        c = (z0 > z) != (z1 > z); m ^= c & (x < (x1 - x0) * (z - z0) / ((z1 - z0) or 1e-9) + x0)
    return m
AVLU = [(-26.4, 11.5), (-21.8, 7.2), (-19.8, 2.2), (-18.6, -3), (-15, -5.6), (-11.5, -7.2), (-6.4, -8.6), (-6.2, -3), (-6.6, 6.2), (3.6, 2.7), (8, 1.4), (17.5, .2), (18, 1.4), (6, 3.6), (-6, 7.6), (-6, 11.4), (-14.5, 13.8), (-21, 17.5), (-23, 21), (-24.4, 21), (-30.8, 21), (-30.8, 14.6)]
SAHAN = [(-31, 13), (-26, 13), (-22.6, 18), (-24.6, 22), (-19, 27), (-24.5, 29.4), (-26.5, 31.5), (-31, 31)]
KILISE = [(-15.6, -.4), (-6.2, -7.3), (-10.8, -15), (-20.5, -7.6)]
mavi = (b > r * 1.35) & (b > .3) & (g < b * .93); sil = inside(AVLU) & (y < 9.6)                          # avlu: yeniden modellenir
sil |= inside(SAHAN) & (y > 11.6) & (y < 17.5) & ((x > -29.4) | (y < 15)); sil |= inside(KILISE) & (y < 7.2) & (y > -1); sil |= mavi & (x < 0) & (y < 17)
sil |= ((x < -28.5) & (z > 9) & (y > -4) & (y < 19)) | ((x < -21) & (z > 18.5) & (y > 11.7) & (y < 32)) | ((x < -29.6) & (z > 12) & (y > -4))                                                                    # tarama kenarındaki erimiş yüzey
INIS = [(-27.6, 20.4, 11.6), (-26.8, 19, 11.6), (-22.9, 12, 5.35), (-21.5, 11.2, 5.35), (-17.6, 11.2, 2.3), (-16.3, 10.6, 2.3), (-14.1, 8.6, 0)]     # avluya inen merdivenin üstü (site.ts DESC)
for (ax, az, ay), (bx, bz, by_) in zip(INIS, INIS[1:]):
    dx, dz = bx - ax, bz - az; q = np.clip(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); h_ = ay + (by_ - ay) * q; sil |= (np.hypot(x - ax - dx * q, z - az - dz * q) < 1.75) & (y > h_ - .6) & (y < h_ + 5)
sil |= inside([(-31, 20), (-31, 8.5), (-26, 8.5), (-23.8, 11.8), (-25.2, 20)]) & (y > 4) & (y < 17.5)
turuncu = (r > .45) & (r > g * 1.6) & (r > b * 1.9) & (x < -24) & (y > 10); sil |= turuncu
yesil = (g > r * 1.35) & (g > .35) & (b > r * 1.05); renkli = ((r > .5) & (r > g * 1.75) & (y < 4.5) & (z < .5) & (x > -6)) | (yesil & (z < 0) & (x > -8)) | (mavi & (x >= 0))
print('yüz', len(T), 'silinen', int(sil.sum()), 'boyanan', int(renkli.sum()))
# önden derinlik haritası (0,5 m): komşu kayalık bu yüzeyden devam eder
nx, ny = 180, 140; D = np.full((ny, nx), np.nan, np.float32); keep = ~sil; ix, iy = ((x + 40) / .5).astype(int), ((y + 30) / .5).astype(int); ok = keep & (ix >= 0) & (ix < nx) & (iy >= 0) & (iy < ny); o = np.argsort(z[ok]); D[iy[ok][o], ix[ok][o]] = z[ok][o]; np.save(f'{OUT}/derinlik.npy', D)

def sub(name, mask):
    F = TB[mask]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; u, inv = np.unique(F, return_inverse=True); m = bpy.data.meshes.new(name); m.from_pydata(V[u].tolist(), [], inv.reshape(-1, 3).tolist()); ob = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(ob); return ob
# kaynak: renkli moloz ve brandaları komşu taş rengine çeken köşe rengi
tint = np.ones((nl, 4), np.float32); tint[:, 3] = 0; tint.reshape(-1, 3, 4)[renkli] = (.52, .48, .42, 1); ca = me.color_attributes.new('boya', 'FLOAT_COLOR', 'CORNER'); ca.data.foreach_set('color', tint.ravel())
t = me.materials[0].node_tree; t.nodes.clear(); N = t.nodes.new; ti = N('ShaderNodeTexImage'); ti.image = img; at = N('ShaderNodeVertexColor'); at.layer_name = 'boya'; mx = N('ShaderNodeMixRGB'); em = N('ShaderNodeEmission'); out = N('ShaderNodeOutputMaterial')
t.links.new(at.outputs['Alpha'], mx.inputs[0]); t.links.new(ti.outputs[0], mx.inputs[1]); t.links.new(at.outputs['Color'], mx.inputs[2]); t.links.new(mx.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], out.inputs[0])
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0
ust = (y > 17) | ((x > 34.5) & (y > -40)) | (y < -14)
for name, mask, hedef, S in (('tarama-yakin', keep & ~ust, 120000, 4096), ('tarama-uzak', keep & ust, 34000, 2048)):
    ob = sub(name, mask); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    # kopuk kırıntıları at
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT'); parts = list(bpy.context.selected_objects); big = [p for p in parts if len(p.data.polygons) > 1500]
    for p in parts:
        if p not in big: bpy.data.objects.remove(p)
    bpy.ops.object.select_all(action='DESELECT')
    for p in big: p.select_set(True)
    bpy.context.view_layer.objects.active = big[0]
    if len(big) > 1: bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active; ob.name = name; md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = hedef / len(ob.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0006); bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new(name, S, S); mt = bpy.data.materials.new(name); mt.use_nodes = True; n = mt.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; mt.node_tree.nodes.active = n; ob.data.materials.clear(); ob.data.materials.append(mt)
    src.select_set(True); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='EMIT', use_selected_to_active=True, cage_extrusion=.12, max_ray_distance=.35, margin=6); im.filepath_raw = f'{OUT}/{name}.png'; im.file_format = 'PNG'; im.save()
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', use_selection=True, export_image_format='NONE', export_materials='NONE'); print(name, len(ob.data.polygons), flush=True)
