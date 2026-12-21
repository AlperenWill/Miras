# Galata Kulesi terası — Blender'da kurulan parçalar (ziyaretçi fotoğraflarına göre). Çıktı: galata-teras.glb
#
# Çalıştırma (Blender kurulu değilse: pip install bpy; Python 3.13):
#   python3.13 scripts/blender/galata_teras_build.py -- build/galata-teras.glb
#   npx @gltf-transform/cli@4 optimize build/galata-teras.glb public/galata-kulesi/galata-teras.glb --compress meshopt \
#     --flatten false --join false --instance false --palette false --simplify false   (adlar korunsun)
#
# Koordinat: oyun (x, y yukarı, z) → Blender (x, -z, y). Her parça tek bir örnektir; oyun (TerraceDetails.tsx) onu
# halka boyunca çoğaltır. Parçanın yerel ekseni: x = teğet, oyun +z (Blender -y) = dışarı (kuleden uzağa), y = yukarı.
# Nesne adları: baba (taş direk + top), demir (kıvrık güvenlik direği), kupeste (ahşap küpeşte halkası, r 8,8),
# kasa (kapı kemeri kasası, eşik seviyesinden), basamak (kapı önündeki iki taş basamak, duvar dibinden).
# Ölçüler GLB kule modelinden ve fotoğraflardan kestirildi (ölçülmedi).
import bpy, bmesh, sys, math

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'galata-teras.glb'
BALCONY_R = 8.8
DOOR_W, DOOR_H = 0.98, 2.3

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def mat(name, color, rough, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


M = {'tas': mat('tas', (0.86, 0.82, 0.76), 0.9), 'demir': mat('demir', (0.02, 0.02, 0.022), 0.45, 0.6), 'ahsap': mat('ahsap', (0.09, 0.05, 0.03), 0.55)}


def obj_from_bm(name, bm, material, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    me.materials.append(material)
    return o


def box(bm, x0, x1, y0, y1, z0, z1):
    r = bmesh.ops.create_cube(bm, size=1)
    for v in r['verts']:
        v.co.x = x0 if v.co.x < 0 else x1
        v.co.y = y0 if v.co.y < 0 else y1
        v.co.z = z0 if v.co.z < 0 else z1


def lathe(bm, prof, steps, center=(0, 0)):
    """prof: [(r, z)] — z ekseni çevresinde döndürülmüş yüzey"""
    vs = [bm.verts.new((center[0] + r, center[1], z)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(center[0], center[1], 0), axis=(0, 0, 1), angle=2 * math.pi, steps=steps, use_merge=True)


def modifiers(o, bevel=0.0, segs=2):
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = segs; b.limit_method = 'ANGLE'
    w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    o.select_set(False)


def cube_uv(o, size=1.0):
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=size, scale_to_bounds=False, correct_aspect=False)
    bpy.ops.object.mode_set(mode='OBJECT')


# ------------------------------------------------------------------ baba: kaide, gövde, başlık (dikdörtgen, pahlı)
bm = bmesh.new()
box(bm, -0.16, 0.16, -0.18, 0.18, 0.0, 0.12)      # kaide
box(bm, -0.13, 0.13, -0.15, 0.15, 0.12, 1.24)     # gövde (küpeştenin içinden geçer)
box(bm, -0.17, 0.17, -0.19, 0.19, 1.24, 1.31)     # başlık plakası
baba = obj_from_bm('baba', bm, M['tas'])
modifiers(baba, bevel=0.014, segs=2)
cube_uv(baba)
# boyun + top: dönel profil (r, z)
bm = bmesh.new()
prof = [(0.0, 1.31), (0.08, 1.31), (0.08, 1.325), (0.06, 1.335), (0.045, 1.355), (0.04, 1.38), (0.05, 1.395)]
cz, R = 1.49, 0.1
for k in range(1, 17):
    t = -math.asin(0.9) + (k / 16) * (math.pi / 2 + math.asin(0.9))    # topun boyna oturduğu yerden tepesine
    prof.append((R * math.cos(t), cz + R * math.sin(t)))
prof.append((0.0, cz + R))
lathe(bm, prof, 24)
top = obj_from_bm('baba_top', bm, M['tas'], smooth=True)
cube_uv(top)
bpy.ops.object.select_all(action='DESELECT')
baba.select_set(True); top.select_set(True); bpy.context.view_layer.objects.active = baba
bpy.ops.object.join()

# ------------------------------------------------------------------ kıvrık güvenlik direği + bağlantı kelepçesi
cu = bpy.data.curves.new('demir_c', 'CURVE'); cu.dimensions = '3D'
sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
pts = [((0, 0, 0), (0, 0.0, 0.25)), ((0, -0.02, 0.62), (0, -0.03, 0.74)), ((0, 0.2, 0.82), (0, 0.13, 0.83))]   # (nokta, sol tutamak); dışa doğru -y
for bp, (co, hl) in zip(sp.bezier_points, pts):
    bp.co = co; bp.handle_left = hl
    bp.handle_right = tuple(2 * c - h for c, h in zip(co, hl))
cu.bevel_depth = 0.014; cu.bevel_resolution = 1; cu.resolution_u = 8; cu.use_fill_caps = True
dc = bpy.data.objects.new('demir', cu); sc.collection.objects.link(dc)
bpy.context.view_layer.objects.active = dc; dc.select_set(True); bpy.ops.object.convert(target='MESH'); dc.select_set(False)
dc.data.materials.clear(); dc.data.materials.append(M['demir'])
bm = bmesh.new(); lathe(bm, [(0.0, -0.02), (0.026, -0.02), (0.026, 0.05), (0.0, 0.05)], 10)
kel = obj_from_bm('kelepce', bm, M['demir'])
bpy.ops.object.select_all(action='DESELECT'); dc.select_set(True); kel.select_set(True); bpy.context.view_layer.objects.active = dc
bpy.ops.object.join()
for p in dc.data.polygons: p.use_smooth = True

# ------------------------------------------------------------------ küpeşte: yuvarlak sırtlı ahşap profil, tam halka
bm = bmesh.new()
rp = [(0.055, 0.0), (0.06, 0.015), (0.056, 0.06), (0.042, 0.092), (0.022, 0.108), (0.0, 0.112)]
prof = [(BALCONY_R - x, z) for x, z in rp] + [(BALCONY_R + x, z) for x, z in reversed(rp)]
prof = [(BALCONY_R - 0.055, 0.0)] + prof[1:-1] + [(BALCONY_R + 0.055, 0.0)]
vs = [bm.verts.new((r, 0, z)) for r, z in prof]
es = [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=320, use_merge=True)
kup = obj_from_bm('kupeste', bm, M['ahsap'], smooth=True)
# UV: u = yay boyu (m), v = profil boyu — damar halka boyunca akar
me = kup.data; uvl = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    for li in poly.loop_indices:
        v = me.vertices[me.loops[li].vertex_index].co
        uvl.data[li].uv = (math.atan2(v.y, v.x) * BALCONY_R, v.z + (math.hypot(v.x, v.y) - BALCONY_R))

# ------------------------------------------------------------------ kapı kasası: kemer yolu boyunca kademeli profil
path = bpy.data.curves.new('kasa_yol', 'CURVE'); path.dimensions = '2D'
sp = path.splines.new('POLY')
rr, hs = DOOR_W / 2 - 0.04, DOOR_H - DOOR_W / 2
pp = [(-rr, 0.0), (-rr, hs)] + [(-rr * math.cos(k / 16 * math.pi), hs + rr * math.sin(k / 16 * math.pi)) for k in range(1, 16)] + [(rr, hs), (rr, 0.0)]
sp.points.add(len(pp) - 1)
for p, (x, z) in zip(sp.points, pp): p.co = (x, z, 0, 1)
prof = bpy.data.curves.new('kasa_profil', 'CURVE'); prof.dimensions = '2D'
s2 = prof.splines.new('POLY'); s2.use_cyclic_u = True
pr = [(-0.045, -0.04), (0.045, -0.04), (0.045, 0.02), (0.03, 0.03), (0.03, 0.05), (-0.045, 0.05)]
s2.points.add(len(pr) - 1)
for p, (x, y) in zip(s2.points, pr): p.co = (x, y, 0, 1)
po = bpy.data.objects.new('kasa_profil', prof); sc.collection.objects.link(po)
path.bevel_mode = 'OBJECT'; path.bevel_object = po; path.use_fill_caps = True
ko = bpy.data.objects.new('kasa', path); sc.collection.objects.link(ko)
ko.rotation_euler = (math.pi / 2, 0, 0)          # yol x-z düzlemine (kapı yüzü teğet düzlemde)
bpy.context.view_layer.objects.active = ko; ko.select_set(True)
bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(rotation=True); ko.select_set(False)
bpy.data.objects.remove(po)
ko.data.materials.clear(); ko.data.materials.append(M['ahsap'])
cube_uv(ko, 0.5)

# ------------------------------------------------------------------ basamaklar: pahlı taş, duvar dibinden dışa
bm = bmesh.new()
box(bm, -(DOOR_W + 0.24) / 2, (DOOR_W + 0.24) / 2, -0.52, -0.2, 0.0, 0.33)
box(bm, -(DOOR_W + 0.36) / 2, (DOOR_W + 0.36) / 2, -0.81, -0.51, 0.0, 0.165)
bas = obj_from_bm('basamak', bm, M['tas'])
modifiers(bas, bevel=0.02, segs=3)
cube_uv(bas)

for o in sc.objects:
    o.location = (0, 0, 0)
    bm = bmesh.new(); bm.from_mesh(o.data)                 # eğri dönüşümleri ters yüz verebilir → hepsi dışa baksın
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True,
                          export_materials='EXPORT', export_normals=True, export_texcoords=True)
print('yazıldı:', OUT, [o.name for o in sc.objects])
