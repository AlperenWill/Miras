# Şeref Holü kabuğu: fotoğraf 2'ye göre geometri + Cycles ile pişirilmiş ışık haritası (lightmap).
# Oyun koordinatı (x, y yukarı, z) -> Blender (x, -z, y). Çıktı: hol.glb (tek UV = ışık haritası UV'si) + hol-lightmap.jpg (+ .json ölçek)
#
# Çalıştırma (Blender kurulu değilse: python3 -m venv v && v/bin/pip install bpy numpy pillow):
#   HALL_JSON=hall.json SAMPLES=128 RES=2048 v/bin/python scripts/blender/hol_bake.py -- public/anitkabir
# hall.json: interior.ts'teki HALL, pierXs(), torchPositions(), SARCOPHAGUS, SARC_PLINTH, SARC_SIZE değerlerinin JSON dökümü.
# Pişirmeden sonra hol-lightmap.json'daki "scale" değerini AnitkabirInterior.tsx'teki HOL_LM_SCALE'e yaz.
import bpy, bmesh, json, sys, os, math
import numpy as np

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
SAMPLES = int(os.environ.get('SAMPLES', '96'))
RES = int(os.environ.get('RES', '2048'))
D = json.load(open(os.environ.get('HALL_JSON') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hall.json')))
H = D['HALL']
x0, x1, fy, cy = H['x0'], H['x1'], H['floorY'], H['ceilY']
wz = H['pierZ'] - H['pier'] / 2
sn, ni, win, door, sd = H['sideNiche'], H['niche'], H['window'], H['door'], H['sideDoor']
xs = D['pierXs']
nxs = [(xs[i] + xs[i + 1]) / 2 for i in range(1, len(xs) - 2)]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def g2b(p):
    return (p[0], -p[2], p[1])

faces = {}  # material -> list of quads (game coords)
def quad(mat, pts, normal):
    a, b, c = [np.array(p, float) for p in pts[:3]]
    n = np.cross(b - a, c - a)
    if np.dot(n, normal) < 0:
        pts = pts[::-1]
    faces.setdefault(mat, []).append([tuple(p) for p in pts])

def rx(mat, x, z0, z1, y0, y1, nx):  # x=sabit düzlem
    if z1 - z0 < 1e-4 or y1 - y0 < 1e-4: return
    quad(mat, [(x, y0, z0), (x, y0, z1), (x, y1, z1), (x, y1, z0)], (nx, 0, 0))
def ry(mat, y, xa, xb, z0, z1, ny):
    if xb - xa < 1e-4 or z1 - z0 < 1e-4: return
    quad(mat, [(xa, y, z0), (xb, y, z0), (xb, y, z1), (xa, y, z1)], (0, ny, 0))
def rz(mat, z, xa, xb, y0, y1, nz):
    if xb - xa < 1e-4 or y1 - y0 < 1e-4: return
    quad(mat, [(xa, y0, z), (xb, y0, z), (xb, y1, z), (xa, y1, z)], (0, 0, nz))

xb = x1 - ni['depth']          # arka duvarın hol yüzü
FL = fy + 0.04
# zemin ve tavan
ry('hallFloor', FL, x0, x1, -wz, wz, 1)
ry('mosaic', cy, x0, x1, -wz, wz, -1)
# yan duvarlar + oyuk pencereler
nTop = sn['y0'] + sn['h']
for s in (-1, 1):
    z = s * wz
    rz('tiger', z, x0, xb, fy + nTop, cy, -s)
    frm = x0
    for x in nxs:
        a, b = x - sn['w'] / 2, x + sn['w'] / 2
        rz('tiger', z, frm, a, FL, fy + nTop, -s); frm = b
        rz('tiger', z, a, b, FL, fy + sn['y0'], -s)
        zi, zo = z, s * (wz + sn['depth'])
        za, zb_ = min(zi, zo), max(zi, zo)
        rx('tombWhite', a, za, zb_, fy + sn['y0'], fy + nTop, 1)
        rx('tombWhite', b, za, zb_, fy + sn['y0'], fy + nTop, -1)
        ry('tombWhite', fy + nTop, a, b, za, zb_, -1)
        ry('tombWhite', fy + sn['y0'], a, b, za, zb_, 1)
        rz('EMIT_niche', s * (wz + sn['depth'] - 0.02), a, b, fy + sn['y0'], fy + nTop, -s)
    rz('tiger', z, frm, xb, FL, fy + nTop, -s)
# giriş duvarı (x0, +x'e bakar) üç kapı açıklığıyla
dz = door['w'] / 2; s0, s1 = sd['z'] - sd['w'] / 2, sd['z'] + sd['w'] / 2
for a, b in ((-wz, -s1), (-s0, -dz), (dz, s0), (s1, wz)):
    rx('tiger', x0, a, b, FL, cy, 1)
rx('tiger', x0, -dz, dz, fy + door['h'], cy, 1)
for s in (-1, 1):
    rx('tiger', x0, min(s * s0, s * s1), max(s * s0, s * s1), fy + sd['h'], cy, 1)
    rx('EMIT_door', x0 - 1.0, min(s * s0, s * s1), max(s * s0, s * s1), FL, fy + sd['h'], 1)
rx('EMIT_door', x0 - 1.0, -dz, dz, FL, fy + door['h'], 1)
# arka duvar ve niş
fr = 0.45; hw, nh = ni['halfW'], ni['h']
for s in (-1, 1):
    a, b = sorted((s * (hw + fr), s * wz))
    rx('tiger', xb, a, b, FL, cy, -1)
    a, b = sorted((s * hw, s * (hw + fr)))
    rx('tombWhite', xb - 0.02, a, b, FL, fy + nh + fr, -1)
    rz('tombWhite', s * hw, xb, x1, FL, fy + nh, -s)                  # niş yan yüzleri
    a, b = sorted((s * win['halfW'], s * hw))
    rx('tombWhite', x1, a, b, FL, fy + nh, -1)                         # pencerenin iki yanı
rx('tombWhite', xb - 0.02, -hw, hw, fy + nh, fy + nh + fr, -1)
rx('tiger', xb, -(hw + fr), hw + fr, fy + nh + fr, cy, -1)
ry('tombWhite', fy + nh, xb, x1, -hw, hw, -1)                          # niş tavanı
rx('tombWhite', x1, -win['halfW'], win['halfW'], FL, fy + win['y0'], -1)
rx('tombWhite', x1, -win['halfW'], win['halfW'], fy + win['y1'], fy + nh, -1)
rx('EMIT_window', x1 + 0.4, -win['halfW'], win['halfW'], fy + win['y0'], fy + win['y1'], -1)

def build(name, quads_by_mat, extra=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    mats = list(quads_by_mat.keys())
    for mi, m in enumerate(mats):
        for q in quads_by_mat[m]:
            vs = [bm.verts.new(g2b(p)) for p in q]
            f = bm.faces.new(vs); f.material_index = mi
    if extra: extra(bm, mats)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    for m in mats:
        ob.data.materials.append(bpy.data.materials.get(m) or bpy.data.materials.new(m))
    return ob

COL = {'hallFloor': (0.45, 0.12, 0.10), 'mosaic': (0.40, 0.08, 0.09), 'tiger': (0.15, 0.16, 0.20), 'tombWhite': (0.9, 0.9, 0.88),
       'whiteMarble': (0.9, 0.9, 0.88), 'redMarble': (0.4, 0.06, 0.05)}

def solids(bm, mats):
    # pahlı kaide ve lahit
    P, S = D['SARC_PLINTH'], D['SARC_SIZE']
    for m in ('whiteMarble', 'redMarble'):
        if m not in mats: mats.append(m)
    def box(mi, lo, hi, top_inset=(0, 0)):
        (ax, ay, az), (bx, by, bz) = lo, hi
        ix, iz = top_inset
        bot = [(ax, ay, az), (bx, ay, az), (bx, ay, bz), (ax, ay, bz)]
        top = [(ax + ix, by, az + iz), (bx, by, az + iz), (bx, by, bz - iz), (ax + ix, by, bz - iz)]
        V = [bm.verts.new(g2b(p)) for p in bot + top]
        for f in ((0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
            bm.faces.new([V[i] for i in f]).material_index = mi
    box(mats.index('whiteMarble'), (x1 - P['len'], fy, -P['halfW']), (x1, fy + P['h'], P['halfW']), (0.45, P['halfW'] * 0.1))
    sx = D['SARCOPHAGUS'][0]
    box(mats.index('redMarble'), (sx - S[0] / 2, fy + P['h'], -S[2] / 2), (sx + S[0] / 2, fy + P['h'] + S[1], S[2] / 2))

solid = {k: v for k, v in faces.items() if not k.startswith('EMIT')}
hall = build('SerefHolu', solid, solids)
bm = bmesh.new(); bm.from_mesh(hall.data); bmesh.ops.recalc_face_normals(bm, faces=[f for f in bm.faces if f.material_index >= len(solid)]); bm.to_mesh(hall.data); bm.free()
emit = build('Isik', {k: v for k, v in faces.items() if k.startswith('EMIT')})

# malzemeler (pişirme için yaklaşık albedo; oyunda kendi gölgelendiricileri kullanılır)
for m in hall.data.materials:
    m.use_nodes = True; bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*COL.get(m.name, (0.5, 0.5, 0.5)), 1)
    bsdf.inputs['Roughness'].default_value = 0.5
E = {'EMIT_niche': ((1.0, 0.98, 0.94), 6.0), 'EMIT_door': ((1.0, 0.95, 0.86), 5.0), 'EMIT_window': ((0.70, 0.90, 0.92), 6.0)}
for m in emit.data.materials:
    m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    em.inputs['Color'].default_value = (*E[m.name][0], 1); em.inputs['Strength'].default_value = E[m.name][1]
    nt.links.new(em.outputs[0], out.inputs[0])
world = bpy.data.worlds.new('W'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.9, 0.92, 1.0, 1); world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0

# lightmap UV
bpy.context.view_layer.objects.active = hall
for o in sc.objects: o.select_set(o is hall)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.01, area_weight=0.0, scale_to_bounds=False)
bpy.ops.object.mode_set(mode='OBJECT')

img = bpy.data.images.new('lightmap', RES, RES, float_buffer=True)
for m in hall.data.materials:
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = False
sc.render.bake.margin = 24
import time; t = time.time()
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True)
print('BAKE s', round(time.time() - t, 1))

px = np.array(img.pixels[:], dtype=np.float32).reshape(RES, RES, 4)[..., :3]
lum = px.mean(axis=2); nz = lum[lum > 1e-4]
p99 = float(np.percentile(nz, 99)); print('p50', float(np.median(nz)), 'p99', p99)
scale = 1.0 / p99
out = np.clip(px * scale, 0, 1) ** (1 / 2.2)                     # sRGB benzeri saklama; oyunda geri doğrusallaştırılır
from PIL import Image, ImageFilter
im = Image.fromarray((np.flipud(out) * 255 + 0.5).astype(np.uint8))
im = im.filter(ImageFilter.MedianFilter(3))                       # Cycles gürültüsünü yumuşat (gürültü giderici yok)
im.save(os.path.join(OUT, 'hol-lightmap.jpg'), quality=90, subsampling=0)   # 4:4:4 — ada kenarlarında renk taşması olmasın
json.dump({'scale': scale}, open(os.path.join(OUT, 'hol-lightmap.json'), 'w'))

# dışa aktar: yalnız hol kabuğu, görüntü düğümleri olmadan
for m in hall.data.materials:
    for n in [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE']: m.node_tree.nodes.remove(n)
bpy.data.objects.remove(emit)
for o in sc.objects: o.select_set(o is hall)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'hol.glb'), export_format='GLB', use_selection=True, export_materials='EXPORT',
                          export_normals=True, export_texcoords=True, export_apply=False, export_yup=True)
print('OK', len(hall.data.polygons), 'faces')
