#!/usr/bin/env python3
"""Fotogrametri taramasını oyuna hazırlar: yerleştirir, istenmeyen parçaları keser, üçgeni düşürür, dokuyu yeni atlasa pişirir.
Çalıştırma: python -I scripts/blender/yer_tarama.py YER CALISMA AD KAYNAK.glb
Yer dosyasındaki TARAMA_KUR[AD] = dict(M=4×4 (three.js ekseninde), sil=lambda x, y, z, r, g, b: maske, ucgen=90000, doku=4096, kirinti=400, yassi=isteğe bağlı maske(x, y, z): zemine bastırılacak bölge)"""
import bpy, importlib.util, math, os, sys
import numpy as np
from mathutils import Matrix
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [D]; from importlib import import_module
YER, CAL, AD, SRC = sys.argv[1:5]; OUT = f'{CAL}/{YER}'; os.makedirs(OUT, exist_ok=True); K = import_module('yerler.' + YER.replace('-', '_')).TARAMA_KUR[AD]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC); sc = bpy.context.scene; obs = [o for o in sc.objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
if len(obs) > 1: bpy.ops.object.join()
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); src = bpy.context.view_layer.objects.active; E = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1.]]); src.data.transform(Matrix((np.linalg.inv(E) @ np.array(K['M'], float) @ E).tolist()) @ src.matrix_world); src.matrix_world = Matrix.Identity(4); me = src.data; me.calc_loop_triangles()
nv, nt, nl = len(me.vertices), len(me.loop_triangles), len(me.loops); V = np.empty(nv * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); T = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); TL = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', TL); MI = np.empty(nt, np.int32); me.loop_triangles.foreach_get('material_index', MI)
U = np.empty(nl * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2)[TL].reshape(-1, 3, 2).mean(1) % 1; col = np.ones((nt, 3), np.float32)
for i, m in enumerate(me.materials):
    im = next((n.image for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None); b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None); nt_ = m.node_tree; q = MI == i; ti = None
    if im: W, H = im.size; px = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(H, W, 4)[::2, ::2, :3]; col[q] = px[(U[q, 1] * (px.shape[0] - 1)).astype(int), (U[q, 0] * (px.shape[1] - 1)).astype(int)]
    renk = tuple(b.inputs['Base Color'].default_value) if b else (1, 1, 1, 1); nt_.nodes.clear(); em, o = nt_.nodes.new('ShaderNodeEmission'), nt_.nodes.new('ShaderNodeOutputMaterial'); nt_.links.new(em.outputs[0], o.inputs[0]); em.inputs[0].default_value = renk
    if im: ti = nt_.nodes.new('ShaderNodeTexImage'); ti.image = im; nt_.links.new(ti.outputs[0], em.inputs[0])
if K.get('yassi'):   # erimiş tezgâh, araba gibi parçalar: silmek yerine çevredeki zemine bastırılır, üstü zemin renginde boyanır (delik ve kesik kenar kalmaz)
    from scipy.ndimage import gaussian_filter
    X, Y, Z = V[:, 0].copy(), V[:, 2].copy(), -V[:, 1]; ic = K['yassi'](X, Y, Z); a0, b0 = X[ic].min() - 2, Z[ic].min() - 2; yk = (X > a0) & (X < X[ic].max() + 2) & (Z > b0) & (Z < Z[ic].max() + 2); ii, jj = ((X[yk] - a0) / .8).astype(int), ((Z[yk] - b0) / .8).astype(int); G = np.full((ii.max() + 1, jj.max() + 1), np.nan)
    for i, j in set(zip(ii.tolist(), jj.tolist())): G[i, j] = np.percentile(Y[yk][(ii == i) & (jj == j)], 8)
    dolu = np.isfinite(G); A = gaussian_filter(np.where(dolu, G, 0), 1.2) / np.maximum(gaussian_filter(dolu.astype(float), 1.2), 1e-6); i, j = np.clip(((X - a0) / .8 - .5), 0, G.shape[0] - 1.001), np.clip(((Z - b0) / .8 - .5), 0, G.shape[1] - 1.001); u, v = i.astype(int), j.astype(int); i, j = i - u, j - v; zem = A[u, v] * (1 - i) * (1 - j) + A[u + 1, v] * i * (1 - j) + A[u, v + 1] * (1 - i) * j + A[u + 1, v + 1] * i * j
    bas = ic & (Y > zem + .16); V[:, 2] = np.where(bas, zem + .05, Y); src.data.vertices.foreach_set('co', V.ravel()); src.data.update(); bt = ic[T].any(1); yan_ = ic[T].all(1) & ~bas[T].any(1); rn = np.median(col[yan_], 0); mt = bpy.data.materials.new('yassi'); mt.use_nodes = True; t = mt.node_tree; t.nodes.clear(); no, rm, em, o = [t.nodes.new('ShaderNode' + q) for q in ('TexNoise', 'ValToRGB', 'Emission', 'OutputMaterial')]; no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 9; no.noise_dimensions = '3D'; tc = t.nodes.new('ShaderNodeNewGeometry')
    lin = np.where(rn <= .04045, rn / 12.92, ((rn + .055) / 1.055) ** 2.4); rm.color_ramp.elements[0].position = .3; rm.color_ramp.elements[1].position = .7; rm.color_ramp.elements[0].color = (*(lin * .8), 1); rm.color_ramp.elements[1].color = (*np.minimum(1, lin * 1.18), 1); t.links.new(tc.outputs['Position'], no.inputs['Vector']); t.links.new(no.outputs[0], rm.inputs[0]); t.links.new(rm.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], o.inputs[0]); src.data.materials.append(mt)
    pi_ = np.empty(nt, np.int32); me.loop_triangles.foreach_get('polygon_index', pi_); mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi); mi[pi_[bt]] = len(src.data.materials) - 1; me.polygons.foreach_set('material_index', mi); print('bastırılan üçgen', int(bt.sum()), 'zemin rengi', rn.round(2), flush=True)
_, ilk, es = np.unique(np.round(V * 500).astype(np.int64), axis=0, return_index=True, return_inverse=True); TB = ilk[es.ravel()][T]; C = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)[T].mean(1); x, y, z = C.T; r, g, b = col.T; keep = ~K['sil'](x, y, z, r, g, b); print('üçgen', nt, 'kalan', int(keep.sum()), 'sınır', C[keep].min(0).round(2), C[keep].max(0).round(2), flush=True)
F = TB[keep]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; u, inv = np.unique(F, return_inverse=True); m = bpy.data.meshes.new(AD); m.from_pydata(V[u].tolist(), [], inv.reshape(-1, 3).tolist()); ob = bpy.data.objects.new(AD, m); sc.collection.objects.link(ob); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
kr = K.get('kirinti', 400)
if kr:
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT'); P = list(bpy.context.selected_objects); big = [p for p in P if len(p.data.polygons) > kr] or [max(P, key=lambda p: len(p.data.polygons))]
    for p in P:
        if p not in big: bpy.data.objects.remove(p)
    bpy.ops.object.select_all(action='DESELECT'); [p.select_set(True) for p in big]; bpy.context.view_layer.objects.active = big[0]
    if len(big) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active; ob.name = AD; h = K.get('ucgen', 90000) / len(ob.data.polygons)
if h < 1: md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = h; bpy.ops.object.modifier_apply(modifier='d')
S = K.get('doku', 4096); ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0006); bpy.ops.object.mode_set(mode='OBJECT')
sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; im = bpy.data.images.new(AD, S, S); mt = bpy.data.materials.new(AD); mt.use_nodes = True; n = mt.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; mt.node_tree.nodes.active = n; ob.data.materials.clear(); ob.data.materials.append(mt); src.select_set(True); ob.select_set(True); bpy.context.view_layer.objects.active = ob; q = K.get('mesafe', .12)
bpy.ops.object.bake(type='EMIT', use_selected_to_active=True, cage_extrusion=q, max_ray_distance=q * 3, margin=6); im.filepath_raw = f'{OUT}/{AD}.png'; im.file_format = 'PNG'; im.save(); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.export_scene.gltf(filepath=f'{OUT}/{AD}.glb', use_selection=True, export_image_format='NONE', export_materials='NONE'); print(AD, len(ob.data.polygons), flush=True)
