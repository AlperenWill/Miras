"""Aslanlı Yol aslanı: Blender'da metaball ile yontulan yumuşak, tek parça yatan aslan (fotoğraf 9).
NOT: yerini heykeller_build.py aldı; oyundaki aslan.glb artık oradan üretilir.
Kullanım: python3.13 scripts/blender/lion_build.py -- çıktı.glb [önizleme.png]
Oyun ekseni: +x başın yönü, y yukarı, z yan; y=0 heykelin taban taşının üstü (lionSculpt.ts ile aynı çerçeve, ~4,3 m boy).
Ortam kapanması Cycles ile köşe rengine pişirilir; ağ ~9 bin üçgene indirilir.
"""
import sys, math
import bpy

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/lion.glb'
PREVIEW = argv[1] if len(argv) > 1 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def g2b(x, y, z): return (x, -z, y)

from mathutils import Vector, Matrix
import bmesh
parts = bmesh.new()
def ell(c, r, stiff=None, neg=False):
    if neg: return
    m = Matrix.Translation(g2b(*c)) @ Matrix.Diagonal((r[0], r[2], r[1], 1))
    bmesh.ops.create_uvsphere(parts, u_segments=24, v_segments=16, radius=1.0, matrix=m)
def cap(a, b, r, stiff=None):
    pa, pb = Vector(g2b(*a)), Vector(g2b(*b)); d = pb - pa; L = d.length
    rot = Vector((1, 0, 0)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    m = Matrix.Translation((pa + pb) / 2) @ rot @ Matrix.Diagonal((L / 2 + r, r, r, 1))
    bmesh.ops.create_uvsphere(parts, u_segments=24, v_segments=12, radius=1.0, matrix=m)

for side in (-1, 1):
    z = side
    # arka bacak: yere yatmış kalça (uyluk kütlesi) ve öne uzanan arka pençe
    ell((-1.3, 0.5, 0.3 * z), (0.75, 0.46, 0.32))
    cap((-1.75, 0.15, 0.46 * z), (-0.6, 0.15, 0.5 * z), 0.15)
    ell((-0.5, 0.13, 0.5 * z), (0.25, 0.13, 0.18))
    # ön bacak: omuzdan dirseğe, sonra yerde öne uzanan önkol ve pençe
    cap((0.7, 0.75, 0.34 * z), (1.0, 0.22, 0.38 * z), 0.24)
    cap((0.95, 0.19, 0.38 * z), (1.72, 0.17, 0.36 * z), 0.2)
    ell((1.86, 0.15, 0.36 * z), (0.3, 0.15, 0.23))
    # yanak
    ell((1.62, 1.2, 0.2 * z), (0.24, 0.2, 0.17))
    # kulak
    ell((1.24, 1.72, 0.25 * z), (0.12, 0.15, 0.09))
# gövde: sağrıdan göğse yükselen kütle
ell((-0.5, 0.62, 0), (1.3, 0.5, 0.48))
ell((-1.5, 0.66, 0), (0.6, 0.55, 0.5))
ell((0.45, 0.8, 0), (0.62, 0.62, 0.55))
# yele: göğüs ve boynu saran sade kütle
ell((0.95, 1.08, 0), (0.55, 0.62, 0.6))
ell((0.82, 0.6, 0), (0.42, 0.5, 0.48))
# baş: alın, burun, çene; ağız kapalı
ell((1.42, 1.36, 0), (0.42, 0.37, 0.37))
ell((1.8, 1.24, 0), (0.28, 0.21, 0.25))
ell((1.68, 1.06, 0), (0.26, 0.14, 0.21))
ell((1.6, 1.52, 0), (0.22, 0.1, 0.33))        # kaş çıkıntısı
# kuyruk: sağrıdan yere iner, yan tarafta öne kıvrılır
cap((-2.05, 0.55, 0.2), (-2.08, 0.12, 0.42), 0.09)
cap((-2.08, 0.1, 0.45), (-1.35, 0.09, 0.62), 0.085)
ell((-1.33, 0.1, 0.63), (0.14, 0.1, 0.11))
me = bpy.data.meshes.new('aslan'); parts.to_mesh(me); parts.free()
me_ob = bpy.data.objects.new('aslan', me); sc.collection.objects.link(me_ob)
bpy.context.view_layer.objects.active = me_ob; me_ob.select_set(True)
rm = me_ob.modifiers.new('rm', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.03; rm.use_smooth_shade = True
bpy.ops.object.modifier_apply(modifier='rm')
# birleşim yerlerine yumuşak geçiş
ls = me_ob.modifiers.new('ls', 'LAPLACIANSMOOTH'); ls.iterations = 18; ls.lambda_factor = 0.6; ls.use_volume_preserve = True
bpy.ops.object.modifier_apply(modifier='ls')
# zemin: y<0 kısmı kes (taban taşına oturur)
bm = bmesh.new(); bm.from_mesh(me_ob.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0.0), plane_no=(0, 0, 1), clear_inner=True)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
bm.to_mesh(me_ob.data); bm.free()
# yumuşat + azalt
m = me_ob.modifiers.new('sm', 'SMOOTH'); m.factor = 0.6; m.iterations = 6
bpy.ops.object.modifier_apply(modifier='sm')
d = me_ob.modifiers.new('dec', 'DECIMATE'); d.ratio = 1.0
nt = len(me_ob.data.polygons)
d.ratio = min(1.0, 9000 / max(1, nt * 2))
bpy.ops.object.modifier_apply(modifier='dec')
for p in me_ob.data.polygons: p.use_smooth = True
print('tris~', sum(len(p.vertices) - 2 for p in me_ob.data.polygons))

# ortam kapanması: köşe rengine Cycles AO pişirme
mat = bpy.data.materials.new('aslan'); mat.use_nodes = True
bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Base Color'].default_value = (0.82, 0.78, 0.7, 1); bsdf.inputs['Roughness'].default_value = 0.85
me_ob.data.materials.append(mat)
ca = me_ob.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
me_ob.data.color_attributes.active_color = ca
# zemin düzlemi (pişirme için; dışa aktarılmaz)
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -0.001)); ground = bpy.context.active_object
sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.device = 'CPU'
bpy.ops.object.select_all(action='DESELECT'); me_ob.select_set(True); bpy.context.view_layer.objects.active = me_ob
sc.render.bake.target = 'VERTEX_COLORS'
print('bake'); bpy.ops.object.bake(type='AO'); print('baked')
# AO'yu yumuşat: 0,35..1 aralığına
for c in ca.data:
    v = c.color[0]; v = 0.35 + 0.65 * v; c.color = (v, v, v, 1)
bpy.data.objects.remove(ground)

if PREVIEW:
    sc.world = bpy.data.worlds.new('w'); sc.world.color = (0.8, 0.85, 0.9)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = g2b(4.6, 2.4, 3.6)
    from mathutils import Vector
    cam.rotation_euler = (Vector(g2b(0.2, 0.7, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun); sun.rotation_euler = (0.7, 0.2, 0.9)
    sun.data.energy = 3
    # önizleme Cycles ile (başsız ortamda GPU yok): AO köşe rengi temel renge çarpılır
    nt_ = mat.node_tree; at = nt_.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Col'
    mu = nt_.nodes.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs['Factor'].default_value = 1
    mu.inputs['A'].default_value = (0.82, 0.78, 0.7, 1)
    nt_.links.new(at.outputs['Color'], mu.inputs['B']); nt_.links.new(mu.outputs['Result'], bsdf.inputs['Base Color'])
    sc.cycles.samples = 24
    sc.render.resolution_x, sc.render.resolution_y = 800, 500; sc.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)

bpy.ops.object.select_all(action='DESELECT'); me_ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, use_selection=True, export_yup=True, export_apply=True, export_normals=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT')
print('OK', OUT)
