# Anıtkabir — Blender'da kurulan dokulu model (referans fotoğraflara göre). Çıktı: anitkabir.glb (+ Şeref Holü ışık haritası).
#
# Çalıştırma (Blender kurulu değilse: pip install bpy numpy pillow; Python 3.13):
#   npx tsx scripts/blender/dump-layout.ts > scripts/blender/layout.json
#   python3 scripts/blender/textures.py build/anitkabir-tex
#   TEX=build/anitkabir-tex python3.13 scripts/blender/anitkabir_build.py -- build/anitkabir.glb
#   (AO=1 ile dış cephelerin ortam kapanması da pişirilir → build/dis-ao.webp, public/anitkabir/ altına kopyalanır; 4 çekirdekte ~8 dk)
#   (isteğe bağlı) BAKE=1 SAMPLES=96 RES=2048 → holün ışık haritası da pişirilir (hol-lightmap.jpg)
#   npx @gltf-transform/cli@4 optimize build/anitkabir.glb public/anitkabir/anitkabir.glb --compress meshopt --texture-compress webp --texture-size 2048 \
#     --flatten false --join false --instance false --palette false --simplify false --weld false --prune-attributes false   (ikinci UV silinmesin)
#
# Koordinat: oyun (x, y yukarı, z) → Blender (x, -z, y); glTF Y-up dışa aktarımı oyun koordinatına geri döner. 1 birim = 1 m.
# Nesne adları oyun tarafında bölüm bölüm kullanılır: mozole, merdiven, hol, gecitler, meydan, revaklar, kuleler, yol.
import bpy, bmesh, json, sys, os, math
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'anitkabir.glb'
TEX = os.environ.get('TEX', 'build/anitkabir-tex')
D = json.load(open(os.path.join(HERE, 'layout.json')))
SIZES = json.load(open(os.path.join(TEX, 'sizes.json')))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ------------------------------------------------------------------ malzemeler
# ad: (doku, döşeme boyu m | None=tekil UV, renk çarpanı, pürüz, metal, normal gücü, ışıyan)
MATS = {
    'tas':          ('tas', SIZES['tas'], None, 0.85, 0, 1.0, None),
    'cati_acik':    ('cati', SIZES['cati'], (1.7, 1.72, 1.78), 0.5, 0.5, 0.6, None),
    'tas_golge':    ('tas', SIZES['tas'], (0.7, 0.62, 0.52), 0.85, 0, 1.0, None),   # revak içi: gölgede kalan cella cephesi
    'tas_koyu':     ('tas', SIZES['tas'], (0.86, 0.84, 0.8), 0.85, 0, 1.0, None),
    'paye':         ('paye', SIZES['paye'], None, 0.82, 0, 1.0, None),                # mozole payeleri: iri sıralar
    'revak_paye':   ('paye', SIZES['paye'], (1, 0.93, 0.85), 0.82, 0, 1.0, None),
    'traverten':    ('traverten', SIZES['traverten'], None, 0.7, 0, 0.6, None),
    'traverten_sicak': ('traverten', SIZES['traverten'], (0.9, 0.76, 0.66), 0.7, 0, 0.6, None),
    'basamak':      ('basamak', SIZES['basamak'], None, 0.7, 0, 0.6, None),
    'koyu_tas':     ('basamak', SIZES['basamak'], (0.33, 0.34, 0.36), 0.6, 0, 0.4, None),
    'mavi_mermer':  ('mavi_mermer', SIZES['mavi_mermer'], None, 0.18, 0, 0.3, None),
    'beyaz_mermer': ('beyaz_mermer', SIZES['beyaz_mermer'], None, 0.25, 0, 0.3, None),
    'yesil_mermer': ('yesil_mermer', SIZES['yesil_mermer'], None, 0.2, 0, 0.3, None),
    'kirmizi_mermer': ('kirmizi_mermer', SIZES['kirmizi_mermer'], None, 0.2, 0, 0.3, None),
    'lahit':        ('beyaz_mermer', SIZES['beyaz_mermer'], (0.86, 0.85, 0.83), 0.3, 0, 0.3, None),   # fotoğraf 10: açık gri mermer lahit
    'hol_duvar':    ('hol_duvar', SIZES['hol_duvar'], None, 0.35, 0, 0.6, None),
    'bej_mermer':   ('bej_mermer', SIZES['bej_mermer'], None, 0.3, 0, 0.3, None),
    'siyah_mermer': (None, None, (0.02, 0.02, 0.024), 0.12, 0, 0, None),
    'hol_kiris':    ('hol_kiris', None, None, 0.6, 0, 0, None),
    'altin_mozaik': ('altin_mozaik', None, None, 0.35, 0.25, 0, None),
    'fresk':        ('fresk', None, (0.92, 0.88, 0.84), 0.85, 0, 0, None),
    'galeri_zemin': ('galeri_zemin', None, None, 0.2, 0, 0, None),
    'galeri_tonoz': (None, None, (0.8, 0.72, 0.58), 0.7, 0, 0, None),
    'hol_zemin':    ('hol_zemin', None, None, 0.08, 0, 0, None),
    'hol_tavan':    ('hol_tavan', None, None, 0.7, 0, 0, None),
    'meydan':       ('meydan', None, None, 0.75, 0, 0, None),
    'kilim':        ('kilim', None, None, 0.85, 0, 0, None),
    'pencere':      ('pencere', None, None, 0.25, 0.2, 0, None),
    'yol':          ('yol', SIZES['yol'], None, 0.75, 0, 0.6, None),
    'cati':         ('cati', SIZES['cati'], None, 0.45, 0.6, 1.0, None),
    'tavan_aski':   (None, None, (0.72, 0.5, 0.22), 0.7, 0, 0, None),          # revak tavanı: koyu altın-okr
    'bronz':        (None, None, (0.13, 0.115, 0.085), 0.5, 0.45, 0, None),
    'demir':        (None, None, (0.03, 0.03, 0.035), 0.5, 0.5, 0, None),
    'cam':          (None, None, (0.05, 0.07, 0.09), 0.08, 0.2, 0, None),
}
_imgs = {}
def image(name, kind):
    key = name + kind
    if key not in _imgs:
        path = os.path.abspath(os.path.join(TEX, f'{name}_{kind}.jpg'))
        if not os.path.exists(path): _imgs[key] = None
        else:
            im = bpy.data.images.load(path); im.name = f'{name}_{kind}'
            if kind == 'n': im.colorspace_settings.name = 'Non-Color'
            _imgs[key] = im
    return _imgs[key]

def make_material(name):
    tex, _, mul, rough, metal, nstr, emit = MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    col_in = b.inputs['Base Color']
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = image(tex, 'c')
        if mul:
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
            mx.inputs[7].default_value = (*mul, 1)
            nt.links.new(t.outputs['Color'], mx.inputs[6]); nt.links.new(mx.outputs[2], col_in)
        else:
            nt.links.new(t.outputs['Color'], col_in)
        n = image(tex, 'n')
        if n is not None and nstr > 0:
            tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = n
            nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstr
            nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    elif mul:
        col_in.default_value = (*mul, 1)
    if emit:
        b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    return m

MAT = {k: make_material(k) for k in MATS}

# ------------------------------------------------------------------ geometri yardımcıları (oyun koordinatında)
def g2b(p): return (p[0], -p[2], p[1])

class Part:
    """Tek nesne: malzeme başına çokgenler + UV'ler"""
    def __init__(self, name):
        self.name = name; self.polys = []          # (mat, [pts], [uvs])
    def poly(self, mat, pts, uv=None):
        pts = [tuple(map(float, p)) for p in pts]
        if uv is None: uv = world_uv(mat, pts)
        self.polys.append((mat, pts, uv))
    def quad_n(self, mat, pts, normal, uv=None):
        a, b, c = [np.array(p, float) for p in pts[:3]]
        if np.dot(np.cross(b - a, c - a), normal) < 0:
            pts = pts[::-1]; uv = uv[::-1] if uv else None
        self.poly(mat, pts, uv)
    def poly_n(self, mat, pts, normal):
        # Newell yöntemiyle içbükey çokgenin de yönünü bulur
        n = np.zeros(3)
        for i in range(len(pts)):
            a, b = np.array(pts[i], float), np.array(pts[(i + 1) % len(pts)], float)
            n += np.array([(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])])
        self.poly(mat, pts if np.dot(n, normal) >= 0 else pts[::-1])
    def box(self, mat, x0, x1, y0, y1, z0, z1, skip=(), mats=None):
        """Eksen hizalı kutu; skip: atlanacak yüzler ('-x','+x','-y','+y','-z','+z'); mats: yüz başına malzeme"""
        if x1 - x0 < 1e-5 or y1 - y0 < 1e-5 or z1 - z0 < 1e-5: return
        F = {
            '+x': ([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], (1, 0, 0)),
            '-x': ([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], (-1, 0, 0)),
            '+y': ([(x0, y1, z0), (x0, y1, z1), (x1, y1, z1), (x1, y1, z0)], (0, 1, 0)),
            '-y': ([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], (0, -1, 0)),
            '+z': ([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], (0, 0, 1)),
            '-z': ([(x0, y0, z0), (x0, y1, z0), (x1, y1, z0), (x1, y0, z0)], (0, 0, -1)),
        }
        for k, (pts, n) in F.items():
            if k in skip: continue
            self.quad_n((mats or {}).get(k, mat), pts, n)
    def cbox(self, mat, c, s, **kw):
        self.box(mat, c[0] - s[0] / 2, c[0] + s[0] / 2, c[1] - s[1] / 2, c[1] + s[1] / 2, c[2] - s[2] / 2, c[2] + s[2] / 2, **kw)
    def lathe(self, mat, prof, c, segs=24, scale=1.0):
        """Dönel yüzey: prof = [(r, y)], c = merkez (oyun)"""
        for i in range(segs):
            a0, a1 = 2 * math.pi * i / segs, 2 * math.pi * (i + 1) / segs
            for j in range(len(prof) - 1):
                (r0, y0), (r1, y1) = prof[j], prof[j + 1]
                P = lambda r, y, a: (c[0] + r * scale * math.cos(a), c[1] + y * scale, c[2] + r * scale * math.sin(a))
                pts = [P(r0, y0, a0), P(r1, y1, a0), P(r1, y1, a1), P(r0, y0, a1)]
                if r0 < 1e-6: pts = [pts[0], pts[1], pts[2]]
                elif r1 < 1e-6: pts = [pts[0], pts[1], pts[3]]
                uv = [(i / segs, j / len(prof))] * len(pts)
                self.poly(mat, pts[::-1], [(a / segs, b) for a, b in [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)][:len(pts)]][::-1])

def world_uv(mat, pts):
    """Dünya ölçekli kutu izdüşümü: dokular metre cinsinden döşenir, taş sıraları hep yatay kalır"""
    T = MATS[mat][1] or 1.0
    a, b, c = [np.array(p, float) for p in pts[:3]]
    n = np.cross(b - a, c - a); an = np.abs(n)
    out = []
    for p in pts:
        x, y, z = p
        if an[1] >= an[0] and an[1] >= an[2]: u, v = x, z
        elif an[0] >= an[2]: u, v = (-z if n[0] > 0 else z), y
        else: u, v = (x if n[2] > 0 else -x), y
        out.append((u / T, v / T))
    return out

def rect_uv(pts, axes, lo, hi):
    """Tekil dokular için: noktaların seçilen iki eksendeki konumu lo..hi aralığından 0..1'e"""
    return [((p[axes[0]] - lo[0]) / (hi[0] - lo[0]), (p[axes[1]] - lo[1]) / (hi[1] - lo[1])) for p in pts]

def build(part, collection=None, lightmap=False):
    me = bpy.data.meshes.new(part.name); bm = bmesh.new()
    uvl = bm.loops.layers.uv.new('UVMap')
    mats = []
    for m, pts, uv in part.polys:
        if m not in mats: mats.append(m)
        vs = [bm.verts.new(g2b(p)) for p in pts]
        try: f = bm.faces.new(vs)
        except ValueError: continue
        f.material_index = mats.index(m); f.smooth = False
        for l, t in zip(f.loops, uv): l[uvl].uv = t
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(part.name, me); (collection or sc.collection).objects.link(ob)
    for m in mats: me.materials.append(MAT[m])
    return ob

P = D['PODIUM_H']; PL = D['PLAZA']; ST = D['STAIRS']; MZ = D['MAUSOLEUM']; HL = D['HALL']
FRONT_X = D['FRONT_X']; LEN, WID = MZ['len'], MZ['wid']; BACK_X = FRONT_X + LEN
X0S, TX = D['STAIR_X0'], D['TERRACE_X']; SD = D['STAIRS_DEPTH']
COLH = MZ['colH']; TOP = P + COLH; CS = MZ['colSize']; COL_Z = D['COL_Z']
pod = MZ['podium']

# ------------------------------------------------------------------ 1) MOZOLE: kaide, sütunlar, saçak, çatı (fotoğraf 5, 11)
mz = Part('mozole')
# kaide (72 × 52 m): yanları ve arkası içe eğimli (şevli) kesme taş; üstte silme, çörtenler ve küçük pencereler (fotoğraf: arka cephe)
CZ, HI = HL['cellaZ'], HL['halfW']; fr, fx0, x1 = HL['front'], HL['x0'], HL['x1']; X1O = x1 + 1.2
px0, px1, pz, BT = pod['x0'], pod['x1'], pod['halfW'], 1.5
def wquad(part, m, pts, n): part.quad_n(m, pts, n)
yT = P - 0.45
for s_ in (-1, 1):
    wquad(mz, 'tas', [(px0, 0, s_ * (pz + BT)), (px1 + BT, 0, s_ * (pz + BT)), (px1, yT, s_ * pz), (px0, yT, s_ * pz)], (0, 0.2, s_))
    wquad(mz, 'tas', [(px0, 0, s_ * (pz + BT)), (px0, yT, s_ * pz), (px0, yT, 0), (px0, 0, 0)], (-1, 0, 0))
wquad(mz, 'tas', [(px1 + BT, 0, -pz - BT), (px1 + BT, 0, pz + BT), (px1, yT, pz), (px1, yT, -pz)], (1, 0.2, 0))
mz.box('traverten', px0 - 0.18, px1 + 0.18, yT, P, -pz - 0.18, pz + 0.18, skip=('-y', '+y'))
# üst yüz: hol ve galerilerin altı açık bırakılır (oradaki döşeme hol modelinde)
def top(xa, xb_, za, zb, m='traverten'): mz.quad_n(m, [(xa, P, za), (xb_, P, za), (xb_, P, zb), (xa, P, zb)], (0, 1, 0))
cx0, cx1, cz1 = FRONT_X + 1 - CS / 2 - 0.35, BACK_X - 1 + CS / 2 + 0.35, COL_Z + CS / 2 + 0.35    # sütunlu alan
top(px0 - 0.18, cx0, -pz - 0.18, pz + 0.18); top(cx1, px1 + 0.18, -pz - 0.18, pz + 0.18)
for s_ in (-1, 1): top(cx0, cx1, *sorted((s_ * cz1, s_ * (pz + 0.18))))
top(cx0, fr, -cz1, cz1, 'beyaz_mermer'); top(X1O, cx1, -cz1, cz1, 'beyaz_mermer')
for s_ in (-1, 1): top(fr, X1O, *sorted((s_ * CZ, s_ * cz1)), 'beyaz_mermer')
def slope_at(y): return BT * (1 - y / yT)
for i in range(9):
    x = px0 + 5 + i * (px1 - px0 - 10) / 8
    for s_ in (-1, 1):
        mz.box('traverten', x - 0.16, x + 0.16, P - 1.0, P - 0.72, *sorted((s_ * (pz - 0.1), s_ * (pz + 1.25))))            # çörten
        if i < 8:
            xw = x + 4; zw = pz + slope_at(3.6); mz.box('demir', xw - 0.28, xw + 0.28, 3.2, 4.0, *sorted((s_ * (zw - 0.5), s_ * (zw + 0.03))))
for i in range(7):
    z = -pz + 4 + i * (2 * pz - 8) / 6
    mz.box('traverten', px1 - 0.1, px1 + 1.25, P - 1.0, P - 0.72, z - 0.16, z + 0.16)
    if i < 6:
        zz = z + (2 * pz - 8) / 12; xw = px1 + slope_at(3.6); mz.box('demir', xw - 0.5, xw + 0.03, 3.2, 4.0, zz - 0.28, zz + 0.28)
# 44 paye: dipte 1,5 m kare, yukarı doğru hafif incelir; kaidesiz, doğrudan döşemeye oturur (fotoğraf)
CT = CS * 0.88
for c in D['columns']:
    x, _, z = c; h0, h1 = CS / 2, CT / 2
    B4 = [(x - h0, P, z - h0), (x + h0, P, z - h0), (x + h0, P, z + h0), (x - h0, P, z + h0)]
    T4 = [(x - h1, TOP, z - h1), (x + h1, TOP, z - h1), (x + h1, TOP, z + h1), (x - h1, TOP, z + h1)]
    for i, n in enumerate(((0, 0, -1), (1, 0, 0), (0, 0, 1), (-1, 0, 0))): j = (i + 1) % 4; mz.quad_n('paye', [B4[i], B4[j], T4[j], T4[i]], n)
# saçak: arşitrav, geri çekik friz ve dişli kuşak, taşan korniş, üst bant
ax0, ax1, az = FRONT_X + 1 - CS / 2 - 0.1, BACK_X - 1 + CS / 2 + 0.1, COL_Z + CS / 2 + 0.1
mz.box('traverten', ax0, ax1, TOP, TOP + 0.5, -az, az, skip=('+y', '-y'))
mz.box('paye', ax0 + 0.05, ax1 - 0.05, TOP + 0.5, TOP + 1.0, -az + 0.05, az - 0.05, skip=('+y', '-y'))
mz.box('tas', ax0 + 0.12, ax1 - 0.12, TOP + 1.0, TOP + 1.85, -az + 0.12, az - 0.12, skip=('-y', '+y'))
# dişler (fotoğraf 5: kornişin altında sık küçük bloklar)
def dentils(xa, xb, z, nz):
    n = int((xb - xa) / 0.55)
    for i in range(n):
        x = xa + (i + 0.5) * (xb - xa) / n
        mz.box('traverten', x - 0.16, x + 0.16, TOP + 1.6, TOP + 1.85, *(sorted((z, z + nz * 0.16))), skip=('-y' if False else '+y',))
def dentils_z(za, zb, x, nx):
    n = int((zb - za) / 0.55)
    for i in range(n):
        z = za + (i + 0.5) * (zb - za) / n
        mz.box('traverten', *(sorted((x, x + nx * 0.16))), TOP + 1.6, TOP + 1.85, z - 0.16, z + 0.16, skip=('+y',))
dentils(ax0 + 0.12, ax1 - 0.12, az - 0.12, 1); dentils(ax0 + 0.12, ax1 - 0.12, -az + 0.12, -1)
dentils_z(-az + 0.12, az - 0.12, ax0 + 0.12, -1); dentils_z(-az + 0.12, az - 0.12, ax1 - 0.12, 1)
mz.box('traverten', ax0 - 0.45, ax1 + 0.45, TOP + 1.85, TOP + 2.35, -az - 0.45, az + 0.45)
mz.box('tas', ax0 - 0.3, ax1 + 0.3, TOP + 2.35, TOP + 2.6, -az - 0.3, az + 0.3, skip=('-y',), mats={'+y': 'traverten'})
# kurşun kaplı alçak kırma çatı
def hip(part, mat, x0, x1, z0, z1, y, rise):
    L, S = x1 - x0, z1 - z0; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    A, B_, C, Dd = (x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)
    if L >= S:   # mahya x boyunca
        r = (L - S) / 2; R1, R2 = (cx - r, y + rise, cz), (cx + r, y + rise, cz)
        faces = ([A, R1, R2, B_], [C, R2, R1, Dd], [Dd, R1, A], [B_, R2, C])
    else:        # mahya z boyunca (uzun yan revak); eskiden ters dönüp dev piramit oluyordu
        r = (S - L) / 2; R1, R2 = (cx, y + rise, cz - r), (cx, y + rise, cz + r)
        for pts, n in (([A, R1, B_], (0, 1, -1)), ([C, R2, Dd], (0, 1, 1)), ([Dd, R2, R1, A], (-1, 1, 0)), ([B_, R1, R2, C], (1, 1, 0))):
            part.poly_n(mat, pts, n)
        return
    for pts in faces:
        part.poly(mat, pts)
hip(mz, 'cati_acik', ax0 - 0.1, ax1 + 0.1, -az - 0.1, az + 0.1, TOP + 2.6, 0.45)   # fotoğraf 5, 11: neredeyse düz, açık gri kurşun

# ön duvar (cella): üç geçit, aralarında dolu duvar; payelerin ardında 2 m derin revak
fr, fx0 = HL['front'], HL['x0']; door, sdoor = HL['door'], HL['sideDoor']
segs = [(-CZ, -sdoor['z'] - sdoor['w'] / 2), (-sdoor['z'] + sdoor['w'] / 2, -door['w'] / 2), (door['w'] / 2, sdoor['z'] - sdoor['w'] / 2), (sdoor['z'] + sdoor['w'] / 2, CZ)]
gc = Part('gecitler')
for a, b in segs:
    gc.box('tas', fr, fx0, P, TOP, a, b, skip=('-y', '+y', '+x'), mats={'-x': 'tas_golge'})
for zc, w, h in ((0, door['w'], door['h']), (-sdoor['z'], sdoor['w'], sdoor['h']), (sdoor['z'], sdoor['w'], sdoor['h'])):
    gc.box('tas', fr, fx0, P + h, TOP, zc - w / 2, zc + w / 2, skip=('+y', '+x', '-z', '+z'), mats={'-y': 'traverten', '-x': 'tas_golge'})
    # geçit içi: krem mermer zemin, kırmızı kasetli tavan, ağızlarda koyu yeşil mermer pilastrlar (fotoğraf 1, 3)
    gc.box('beyaz_mermer', fr, fx0, P, P + 0.03, zc - w / 2, zc + w / 2, skip=('-y',))
    gc.box('kirmizi_mermer', fr + 0.4, fx0 - 0.4, P + h - 0.06, P + h, zc - w / 2 + 0.35, zc + w / 2 - 0.35, skip=('+y',))
    for sz in (-1, 1):
        for px in (fr + 0.3, fx0 - 0.3):
            gc.box('yesil_mermer', px - 0.3, px + 0.3, P, P + h, zc + sz * (w / 2) - 0.03, zc + sz * (w / 2) + 0.03, skip=('-y', '+y'))
def arch_pts(hw, spring, rise, n=16):
    """basık (segment) kemer: -hw..hw, uçlarda spring, tepede spring + rise"""
    R = (hw * hw + rise * rise) / (2 * rise); yc = spring + rise - R; a0 = math.asin(hw / R)
    return [(R * math.sin(-a0 + 2 * a0 * k / n), yc + R * math.cos(-a0 + 2 * a0 * k / n)) for k in range(n + 1)]
def arch_face(part, m, x, hw, y0, spring, rise, ow, otop, nx):
    """x düzleminde, ortasında basık kemerli açıklık olan yüz: açıklık ±hw, dış sınır ±ow × otop"""
    def q(pts): part.quad_n(m, [(x, y, z) for z, y in pts], (nx, 0, 0))
    for s_ in (-1, 1): q([(s_ * hw, y0), (s_ * ow, y0), (s_ * ow, spring), (s_ * hw, spring)]); q([(s_ * hw, spring), (s_ * ow, spring), (s_ * ow, otop), (s_ * hw, otop)])
    A = arch_pts(hw, spring, rise)
    for (za, ya), (zb, yb) in zip(A, A[1:]): q([(za, ya), (zb, yb), (zb, otop), (za, otop)])
def arch_soffit(part, m, xa, xb_, hw, spring, rise, uv=False):
    A = arch_pts(hw, spring, rise); n = len(A) - 1
    for k in range(n):
        (za, ya), (zb, yb) = A[k], A[k + 1]
        part.quad_n(m, [(xa, ya, za), (xb_, ya, za), (xb_, yb, zb), (xa, yb, zb)], (0, -1, 0), [(k / n, 0), (k / n, 1), ((k + 1) / n, 1), ((k + 1) / n, 0)] if uv else None)

# iç yapının (cella) yan duvarları: dolu taş, altta galeri pencereleri (açıklık gerçek, cam yok, bronz kafes)
xs = D['pierXs']; gwx = [(xs[i] + xs[i + 1]) / 2 for i in range(len(xs) - 1)]; gw = HL['galWin']
for s in (-1, 1):
    zo, zi = s * CZ, s * HI; frm = fr
    def rzz(m, xa, xb_, ya, yb, z=zo, n=s): mz.quad_n(m, [(xa, ya, z), (xb_, ya, z), (xb_, yb, z), (xa, yb, z)], (0, 0, n))
    rzz('tas_golge', fr, X1O, P + gw['y1'], TOP)
    for x in gwx:
        a, b = x - gw['w'] / 2, x + gw['w'] / 2
        rzz('tas_golge', frm, a, P, P + gw['y1']); rzz('tas_golge', a, b, P, P + gw['y0']); frm = b
        for xx, n in ((a, 1), (b, -1)): mz.quad_n('bej_mermer', [(xx, P + gw['y0'], zo), (xx, P + gw['y0'], zi), (xx, P + gw['y1'], zi), (xx, P + gw['y1'], zo)], (n, 0, 0))
        for yy, n in ((gw['y0'], 1), (gw['y1'], -1)): mz.quad_n('bej_mermer', [(a, P + yy, zo), (b, P + yy, zo), (b, P + yy, zi), (a, P + yy, zi)], (0, n, 0))
        # söve ve kafes
        for (xa, xb_, ya, yb) in ((a - 0.22, a, gw['y0'] - 0.22, gw['y1'] + 0.22), (b, b + 0.22, gw['y0'] - 0.22, gw['y1'] + 0.22), (a, b, gw['y1'], gw['y1'] + 0.22), (a, b, gw['y0'] - 0.22, gw['y0'])):
            mz.box('bej_mermer', xa, xb_, P + ya, P + yb, *sorted((zo, zo + s * 0.08)))
        zk = sorted((zo - s * 0.3, zo - s * 0.35))
        for k in range(1, 5): xm = a + (b - a) * k / 5; mz.box('bronz', xm - 0.02, xm + 0.02, P + gw['y0'], P + gw['y1'], *zk, skip=('-y', '+y'))
        for k in range(1, 8): ym = gw['y0'] + (gw['y1'] - gw['y0']) * k / 8; mz.box('bronz', a, b, P + ym - 0.02, P + ym + 0.02, *zk, skip=('-x', '+x'))
    rzz('tas_golge', frm, X1O, P, P + gw['y1'])
# arka duvar: Ankara Kalesi'ne bakan basık kemerli büyük pencere
win = HL['window']; wsp = P + win['y1'] - win['rise']
arch_face(mz, 'tas_golge', X1O, win['halfW'], P + win['y0'], wsp, win['rise'], CZ, TOP, 1)
mz.quad_n('tas_golge', [(X1O, P, -CZ), (X1O, P, CZ), (X1O, P + win['y0'], CZ), (X1O, P + win['y0'], -CZ)], (1, 0, 0))
arch_soffit(mz, 'bej_mermer', x1, X1O, win['halfW'], wsp, win['rise'])
for s in (-1, 1): mz.quad_n('bej_mermer', [(x1, P + win['y0'], s * win['halfW']), (X1O, P + win['y0'], s * win['halfW']), (X1O, wsp, s * win['halfW']), (x1, wsp, s * win['halfW'])], (0, 0, -s))
mz.quad_n('bej_mermer', [(x1, P + win['y0'], -win['halfW']), (X1O, P + win['y0'], -win['halfW']), (X1O, P + win['y0'], win['halfW']), (x1, P + win['y0'], win['halfW'])], (0, 1, 0))

# dört yanı dolaşan revakın tavanı: sütundan duvara taş kirişler, aralarında 40 fresk (kısa kenarda 7, uzun kenarda 13)
def ceil_q(m, xa, xb_, za, zb, y, uv=None): mz.quad_n(m, [(xa, y, za), (xb_, y, za), (xb_, y, zb), (xa, y, zb)], (0, -1, 0), uv)
ceil_q('traverten', ax0, fr, -az, az, TOP); ceil_q('traverten', X1O, ax1, -az, az, TOP)
for s in (-1, 1): ceil_q('traverten', fr, X1O, *sorted((s * CZ, s * az)), TOP)
colz = sorted({round(c[2], 4) for c in D['columns'] if abs(c[0] - (FRONT_X + 1)) < 0.01}); colx = sorted({round(c[0], 4) for c in D['columns'] if abs(abs(c[2]) - COL_Z) < 0.01})
BH, BWd = 0.55, 0.9; nf = 0
UVF = [(0, 0), (1, 0), (1, 1), (0, 1)]
for xa, xb_ in ((colx[0] + CS / 2, fr), (X1O, colx[-1] - CS / 2)):
    for z in colz[1:-1]: mz.box('tas_golge', xa, xb_, TOP - BH, TOP, z - BWd / 2, z + BWd / 2, skip=('+y',))
    for za, zb in zip(colz, colz[1:]):
        za, zb = za + BWd / 2 + 0.35, zb - BWd / 2 - 0.35
        ceil_q('fresk', xa + 0.35, xb_ - 0.35, za, zb, TOP - 0.03, [UVF[0], UVF[3], UVF[2], UVF[1]]); nf += 1
for s in (-1, 1):
    za, zb = sorted((s * CZ, s * (COL_Z - CS / 2)))
    for x in colx[1:-1]: mz.box('tas_golge', x - BWd / 2, x + BWd / 2, TOP - BH, TOP, za, zb, skip=('+y',))
    for xa, xb_ in list(zip(colx, colx[1:]))[1:-1]:
        ceil_q('fresk', xa + BWd / 2 + 0.35, xb_ - BWd / 2 - 0.35, za + 0.35, zb - 0.35, TOP - 0.03, UVF); nf += 1
assert nf == 40, nf
# döşemede sütun aralarına denk gelen, kırmızı mermer şeritle çevrili beyaz alanlar
def ring(xa, xb_, za, zb, w=0.22):
    for q in ((xa, xb_, za, za + w), (xa, xb_, zb - w, zb), (xa, xa + w, za + w, zb - w), (xb_ - w, xb_, za + w, zb - w)): mz.quad_n('kirmizi_mermer', [(q[0], P + 0.012, q[2]), (q[1], P + 0.012, q[2]), (q[1], P + 0.012, q[3]), (q[0], P + 0.012, q[3])], (0, 1, 0))
for za, zb in zip(colz, colz[1:]):
    ring(colx[0] + 1.1, fr - 0.4, za + 0.5, zb - 0.5); ring(X1O + 0.4, colx[-1] - 1.1, za + 0.5, zb - 0.5)
for xa, xb_ in list(zip(colx, colx[1:]))[1:-1]:
    for s in (-1, 1): ring(xa + 0.5, xb_ - 0.5, *sorted((s * (CZ + 0.4), s * (COL_Z - 1.1))))

# ------------------------------------------------------------------ 2) MERDİVEN, KÜRSÜ, MANGAL DUVARLARI (fotoğraf 6, 11)
mr = Part('merdiven')
FLT = D['FLIGHTS']; FX = D['flightX0'] + [TX]; LY = D['landingY']; T_ = ST['tread']; R_ = ST['rise']
NS = FLT['n']; HW = FLT['halfW']
# üç kol, iki derin sahanlık (fotoğraf 5, 6, 11): alt kol en geniş, üstteki kollar daralır; daralan kolun yanında sahanlık şeridi kaideye kadar uzanır
def flight_pts(k, z, base):
    """k. kolun yan yüzü: base'den basamak profiliyle çıkar, sonra bir üst sahanlık hizasında kaideye kadar düz gider"""
    pts = [(FX[k], base, z)]
    for i in range(NS[k]):
        xa = FX[k] + i * T_; yy = LY[k] + (i + 1) * R_
        pts += [(xa, yy, z), (FX[k + 1] if i == NS[k] - 1 else xa + T_, yy, z)]
    if pts[-1][0] < TX: pts.append((TX, LY[k + 1], z))
    pts.append((TX, base, z))
    return pts
for k in range(3):
    w = HW[k]
    for i in range(NS[k]):
        xa = FX[k] + i * T_; y0, y1 = LY[k] + i * R_, LY[k] + (i + 1) * R_
        xe = FX[k + 1] if i == NS[k] - 1 else xa + T_
        mr.quad_n('basamak', [(xa, y0, -w), (xa, y1, -w), (xa, y1, w), (xa, y0, w)], (-1, 0, 0))
        mr.quad_n('basamak', [(xa, y1, -w), (xe, y1, -w), (xe, y1, w), (xa, y1, w)], (0, 1, 0))
        mr.box('basamak', xa - 0.03, xa + 0.02, y1 - 0.035, y1, -w, w, skip=('+x',))   # basamak burnu
    for s_ in (-1, 1):
        # kolun yan yüzü: altındaki şeritten (ya da meydandan) yukarı
        base = LY[k]
        mr.poly_n('tas' if k == 0 else 'basamak', flight_pts(k, s_ * w, base), (0, 0, s_))
        if k < 2:
            # daralan bir sonraki kolun yanında sahanlık şeridi kaideye kadar
            w2 = HW[k + 1]; za, zb = sorted((s_ * w2, s_ * w))
            mr.quad_n('basamak', [(FX[k + 1], LY[k + 1], za), (TX, LY[k + 1], za), (TX, LY[k + 1], zb), (FX[k + 1], LY[k + 1], zb)], (0, 1, 0))
        # yanak: kolun kenarında eğimle yükselen alçak taş korkuluk (fotoğraf 5'teki çapraz bantlar)
        ch, cw = 0.42, 0.55
        zi, zo = sorted((s_ * (w - cw), s_ * w))
        xa, xb_ = FX[k], FX[k] + NS[k] * T_
        ya, yb = LY[k], LY[k + 1]
        for zz, nz in ((zi, -1), (zo, 1)):
            mr.poly_n('traverten', [(xa, ya, zz), (xb_, yb, zz), (xb_, yb + ch, zz), (xa, ya + ch, zz)], (0, 0, nz))
        mr.quad_n('traverten', [(xa, ya + ch, zi), (xb_, yb + ch, zi), (xb_, yb + ch, zo), (xa, ya + ch, zo)], (-(yb - ya), xb_ - xa, 0))
        mr.quad_n('traverten', [(xa, ya, zi), (xa, ya + ch, zi), (xa, ya + ch, zo), (xa, ya, zo)], (-1, 0, 0))
        mr.quad_n('traverten', [(xb_, yb, zi), (xb_, yb + ch, zi), (xb_, yb + ch, zo), (xb_, yb, zo)], (1, 0, 0))
# hitabet kürsüsü (fotoğraf 6): üst kolun önüne taşan traverten blok merdivenle bütün; gövde kolun içine gömülür,
# üst levha 11. basamağın hizasında (KURSU.top) ve KURSU.back'te o basamağın basışıyla birleşir; arkası ayrı duvar değil
KU = D['KURSU']; ky = KU['y']; kw = KU['halfW']; kb = KU['back']; kt = KU['top']
mr.box('traverten', KU['x0'], kb, ky, kt - 0.16, -kw, kw, skip=('-y', '+x'))
mr.box('traverten', KU['x0'] - 0.15, kb, kt - 0.16, kt, -kw - 0.15, kw + 0.15, skip=('+x',))
mr.box('traverten', KU['x0'] - 0.08, KU['x1'] + 0.3, ky, ky + 0.22, -kw - 0.08, kw + 0.08, skip=('-y', '+x'))
# mangal terasları: orta ve üst kolun iki yanında kaideye kadar uzanan yüksek kesme taş kütle; üstünde cepheye paralel beşer koyu bronz çanak
BW = D['BRAZIER_WALL']
BOWL = [(0, 0), (0.55, 0), (0.55, 0.12), (0.32, 0.2), (0.28, 0.75), (0.45, 0.85), (0.9, 0.95), (1.5, 1.2), (1.95, 1.6), (2.02, 1.72), (1.9, 1.72), (1.4, 1.32), (0, 1.22)]
for s in (-1, 1):
    za, zb = sorted((s * BW['z0'], s * BW['z1']))
    mr.box('tas', BW['x0'], BW['x1'], 0.4, BW['h'] - 0.3, za, zb, skip=('-y', '+y'))
    mr.box('traverten', BW['x0'] - 0.1, BW['x1'] + 0.1, 0, 0.4, za - 0.1, zb + 0.1, skip=('-y',))
    mr.box('traverten', BW['x0'] - 0.15, BW['x1'] + 0.15, BW['h'] - 0.3, BW['h'] + 0.24, za - 0.15, zb + 0.15, skip=('-y',))
    for i in range(5):
        z = s * (BW['z0'] + 1.6 + i * ((BW['z1'] - BW['z0'] - 3.2) / 4))
        mr.lathe('bronz', BOWL, (BW['x0'] + 1.5, BW['h'] + 0.24, z), 28, 0.6)

# ------------------------------------------------------------------ 3) ŞEREF HOLÜ kabuğu (fotoğraf 10)
hl = Part('hol')
fy, cy, wz, FL = HL['floorY'], HL['ceilY'], HL['nave'], HL['floorY'] + 0.02
ni, po, hx0, hx1 = HL['niche'], HL['portal'], fx0, x1
xb = hx1 - ni['depth']; ZG = HL['pierZ'] + HL['pier'] / 2; nxs = D['portalXs']; SPR = D['SARC_PLINTH']; pH = fy + SPR['h']
def rx(m, x, za, zb, ya, yb, nx):
    if zb - za > 1e-4 and yb - ya > 1e-4: hl.quad_n(m, [(x, ya, za), (x, ya, zb), (x, yb, zb), (x, yb, za)], (nx, 0, 0))
def ry(m, y, xa, xb_, za, zb, ny, uv=None):
    if xb_ - xa > 1e-4 and zb - za > 1e-4: hl.quad_n(m, [(xa, y, za), (xb_, y, za), (xb_, y, zb), (xa, y, zb)], (0, ny, 0), uv)
def rz(m, z, xa, xb_, ya, yb, nz):
    if xb_ - xa > 1e-4 and yb - ya > 1e-4: hl.quad_n(m, [(xa, ya, z), (xb_, ya, z), (xb_, yb, z), (xa, yb, z)], (0, 0, nz))
# zemin: tekil doku (hol boyunca x0..x1, z ±9)
pts = [(hx0, FL, -wz), (xb, FL, -wz), (xb, FL, wz), (hx0, FL, wz)]
hl.quad_n('hol_zemin', pts, (0, 1, 0), [((p[0] - hx0) / (hx1 - hx0), 1 - (p[2] + wz) / (2 * wz)) for p in pts])
# tavan: 27 kiriş (altın kilim kuşaklı), aralarında bordo kasetler, iki boyuna kuşak
NB = HL['beams']; st = (xb - hx0) / NB; bw2, bh = HL['beamW'], HL['beamH']; ZT = 2 * wz / 9
for i in range(NB):
    ca, cb = hx0 + i * st, hx0 + (i + 1) * st; ba, bb = cb - bw2, cb
    for k in range(9):
        za = -wz + k * ZT; ry('hol_tavan', cy, ca, ba, za, za + ZT, -1, [(0, 0), (0, 1), (1, 1), (1, 0)])
        U = [(0, 0), (0, 1), (1, 1), (1, 0)]
        ry('hol_kiris', cy - bh, ba, bb, za, za + ZT, -1, U)
        for x, nx in ((ba, -1), (bb, 1)): hl.quad_n('hol_kiris', [(x, cy - bh, za), (x, cy, za), (x, cy, za + ZT), (x, cy - bh, za + ZT)], (nx, 0, 0), U)
for s in (-1, 1):
    n = int((xb - hx0) / 2.0); L_ = (xb - hx0) / n
    for k in range(n): xa = hx0 + k * L_; hl.quad_n('hol_kiris', [(xa, cy - bh - 0.05, s * 4.6 - 0.3), (xa + L_, cy - bh - 0.05, s * 4.6 - 0.3), (xa + L_, cy - bh - 0.05, s * 4.6 + 0.3), (xa, cy - bh - 0.05, s * 4.6 + 0.3)], (0, -1, 0), [(0, 0), (1, 0), (1, 1), (0, 1)])
    hl.box('hol_kiris', hx0, xb, cy - bh - 0.05, cy - bh, *sorted((s * 4.3, s * 4.9)), skip=('+y', '-y', '-x', '+x'))
    # duvar üstünde ince beyaz taş friz
    hl.box('bej_mermer', hx0, xb, cy - bh - 0.35, cy - bh - 0.1, *sorted((s * wz, s * (wz - 0.08))), skip=('-x', '+x'))
# yan duvarlar: gri-yeşil sıra taş; yedişer bej söveli açıklık galeriye açılır
pT, pf = fy + po['h'], po['frame']
def frame_z(z, n, a, b):
    """açıklık sövesi: duvardan 10 cm taşan iki kademeli çerçeve"""
    for (o, t, d_) in ((pf, 0, 0.1), (pf * 0.55, 0, 0.16)):
        zz = sorted((z, z + n * d_))
        hl.box('bej_mermer', a - o, a, FL, pT + o, *zz, skip=('-y',)); hl.box('bej_mermer', b, b + o, FL, pT + o, *zz, skip=('-y',)); hl.box('bej_mermer', a, b, pT, pT + o, *zz, skip=('-x', '+x'))
for s in (-1, 1):
    z = s * wz; zg = s * ZG; vs = HL['galleryY'] - HL['vaultRise']
    rz('hol_duvar', z, hx0, xb, pT, cy, -s); rz('bej_mermer', zg, hx0, hx1, pT, HL['galleryY'], s)
    frm = hx0; fg = hx0
    for x in nxs:
        a, b = x - po['w'] / 2, x + po['w'] / 2
        rz('hol_duvar', z, frm, a, FL, pT, -s); rz('bej_mermer', zg, fg, a, FL, pT, s); frm = fg = b
        za, zb_ = sorted((z, zg))
        rx('bej_mermer', a, za, zb_, FL, pT, 1); rx('bej_mermer', b, za, zb_, FL, pT, -1); ry('bej_mermer', pT, a, b, za, zb_, -1); ry('beyaz_mermer', FL, a, b, za, zb_, 1)
        frame_z(z, -s, a, b)
    rz('hol_duvar', z, frm, xb, FL, pT, -s); rz('bej_mermer', zg, fg, hx1, FL, pT, s)
    # galeri: dokuz bölme; zeminde siyah koç boynuzları, üstte çapraz tonoz, dışta pencere
    zi = s * HI; za, zb_ = sorted((zg, zi))
    for i in range(len(xs) - 1):
        a, b = xs[i], xs[i + 1]; ry('galeri_zemin', FL, a, b, za, zb_, 1, [(0, 0), (1, 0), (1, 1), (0, 1)])
        N_ = 8; hv = lambda u, v: vs + HL['vaultRise'] * max(math.sqrt(max(0, 1 - u * u)), math.sqrt(max(0, 1 - v * v)))
        for iu in range(N_):
            for iv in range(N_):
                c4 = [(iu, iv), (iu + 1, iv), (iu + 1, iv + 1), (iu, iv + 1)]; uvs = [(-math.cos(math.pi * p / N_), -math.cos(math.pi * q / N_)) for p, q in c4]
                p4 = [(a + (b - a) * (u + 1) / 2, hv(u, v), za + (zb_ - za) * (v + 1) / 2) for u, v in uvs]
                hl.quad_n('galeri_tonoz', p4[:3], (0, -1, 0)); hl.quad_n('galeri_tonoz', [p4[0], p4[2], p4[3]], (0, -1, 0))
        w0, w1 = (a + b) / 2 - gw['w'] / 2, (a + b) / 2 + gw['w'] / 2
        rz('bej_mermer', zi, a, w0, FL, HL['galleryY'], -s); rz('bej_mermer', zi, w1, b, FL, HL['galleryY'], -s)
        rz('bej_mermer', zi, w0, w1, FL, fy + gw['y0'], -s); rz('bej_mermer', zi, w0, w1, fy + gw['y1'], HL['galleryY'], -s)
    rx('bej_mermer', hx0, za, zb_, FL, HL['galleryY'], 1); rx('bej_mermer', hx1, za, zb_, FL, HL['galleryY'], -1)
# giriş duvarı (iç yüz) üç kapı açıklığıyla
dz = door['w'] / 2; s0, s1 = sdoor['z'] - sdoor['w'] / 2, sdoor['z'] + sdoor['w'] / 2
for a, b in ((-wz, -s1), (-s0, -dz), (dz, s0), (s1, wz)): rx('hol_duvar', hx0, a, b, FL, cy, 1)
rx('hol_duvar', hx0, -dz, dz, fy + door['h'], cy, 1)
for s in (-1, 1): rx('hol_duvar', hx0, *sorted((s * s0, s * s1)), fy + sdoor['h'], cy, 1)
# lahit nişi: kademeli bej çerçeve, basık kemerli altın mozaik tonoz, dipte neredeyse niş genişliğinde pencere
nw, nsp, of = ni['halfW'], fy + ni['h'] - ni['rise'], ni['frame']; ft = cy - bh - 0.4
for s in (-1, 1): rx('hol_duvar', xb, *sorted((s * (nw + of), s * wz)), FL, cy, -1)
rx('hol_duvar', xb, -(nw + of), nw + of, ft, cy, -1)
arch_face(hl, 'bej_mermer', xb - 0.12, nw, FL, nsp, ni['rise'], nw + of, ft, -1)
for s in (-1, 1):                                                        # dış kademe ve kenar kalınlığı
    hl.box('bej_mermer', xb - 0.34, xb, FL, ft + 0.12, *sorted((s * (nw + of), s * (nw + of - 0.34))), skip=('-y', '+x'))
hl.box('bej_mermer', xb - 0.34, xb, ft - 0.22, ft + 0.12, -(nw + of - 0.34), nw + of - 0.34, skip=('+x', '-z', '+z'))
arch_soffit(hl, 'bej_mermer', xb - 0.12, xb + 0.3, nw, nsp, ni['rise']); arch_soffit(hl, 'altin_mozaik', xb + 0.3, hx1, nw, nsp, ni['rise'], True)
for s in (-1, 1): rz('bej_mermer', s * nw, xb - 0.12, hx1, FL, nsp, -s)
arch_face(hl, 'bej_mermer', hx1, win['halfW'], fy + win['y0'], wsp, win['rise'], nw, fy + ni['h'], -1)
# kaide: nişten hole taşan, önü ve yanları eğimli bej mermer; üstünde siyah taban ve kırmızı lahit
xf, sl, pw = hx1 - SPR['len'], 2.4, SPR['halfW']
ry('bej_mermer', pH, xb, hx1, -nw, nw, 1); ry('bej_mermer', pH, xf + sl, xb, -pw + 1.5, pw - 1.5, 1)
hl.box('bej_mermer', xf - 0.25, xb, fy, fy + 0.12, -pw - 0.25, pw + 0.25, skip=('-y', '+x'))
b0 = fy + 0.12
hl.quad_n('bej_mermer', [(xf, b0, -pw), (xf, b0, pw), (xf + sl, pH, pw - 1.5), (xf + sl, pH, -pw + 1.5)], (-1, 1, 0))
for s in (-1, 1): hl.quad_n('bej_mermer', [(xf, b0, s * pw), (xb, b0, s * pw), (xb, pH, s * (pw - 1.5)), (xf + sl, pH, s * (pw - 1.5))], (0, 1, s))
SS, SA, SB = D['SARC_SIZE'], D['SARCOPHAGUS'], D['SARC_STAND']; sx = SA[0]
hl.box('siyah_mermer', sx - SB['len'] / 2, sx + SB['len'] / 2, pH, pH + SB['h'], -SB['halfW'], SB['halfW'], skip=('-y',))
sy = pH + SB['h']; bwz, twz, sL = D['SARC_BOTTOM_W'] / 2, SS[2] / 2, SS[0] / 2
def loft(m, secs):
    for (y0, l0, w0), (y1, l1, w1) in zip(secs, secs[1:]):
        R0 = [(sx - l0, y0, -w0), (sx + l0, y0, -w0), (sx + l0, y0, w0), (sx - l0, y0, w0)]; R1 = [(sx - l1, y1, -w1), (sx + l1, y1, -w1), (sx + l1, y1, w1), (sx - l1, y1, w1)]
        for i, n in enumerate(((0, 0, -1), (1, 0, 0), (0, 0, 1), (-1, 0, 0))):
            j = (i + 1) % 4; q = [R0[i], R0[j], R1[j], R1[i]]
            hl.quad_n(m, q, n if y1 - y0 > 1e-4 else (0, 1 if l1 < l0 else -1, 0))
    y, l, w = secs[-1]; hl.quad_n(m, [(sx - l, y, -w), (sx + l, y, -w), (sx + l, y, w), (sx - l, y, w)], (0, 1, 0))
sH = SS[1]
loft('kirmizi_mermer', [(sy, sL - 0.05, bwz), (sy + 0.16, sL - 0.05, bwz), (sy + 0.2, sL - 0.12, bwz - 0.07), (sy + sH - 0.3, sL - 0.09, twz - 0.07), (sy + sH - 0.26, sL, twz), (sy + sH - 0.06, sL, twz), (sy + sH, sL - 0.06, twz - 0.06)])

# ------------------------------------------------------------------ 4) MEYDAN (fotoğraf 2, 4, 11)
md = Part('meydan')
pw, pd = PL['w'], PL['d']
pts = [(-pw / 2, 0.02, -pd / 2), (pw / 2, 0.02, -pd / 2), (pw / 2, 0.02, pd / 2), (-pw / 2, 0.02, pd / 2)]
md.quad_n('meydan', pts, (0, 1, 0), [((p[0] + pw / 2) / pw, 1 - (p[2] + pd / 2) / pd) for p in pts])
# çevre döşemesi (meydan dışı geniş traverten alan)
ex0, ex1, ez0, ez1 = -pw / 2 - 18, pw / 2 + 22, -pd / 2 - 22, pd / 2 + 22
for (a, b, c, d_) in ((ex0, ex1, ez0, -pd / 2), (ex0, ex1, pd / 2, ez1), (ex0, -pw / 2, -pd / 2, pd / 2), (pw / 2, ex1, -pd / 2, pd / 2)):
    md.quad_n('traverten', [(a, 0.0, c), (b, 0.0, c), (b, 0.0, d_), (a, 0.0, d_)], (0, 1, 0))
# meydan kenarında alçak bordür
md.box('traverten', -pw / 2 - 0.4, pw / 2 + 0.4, 0, 0.06, -pd / 2 - 0.4, -pd / 2, skip=('-y',))
md.box('traverten', -pw / 2 - 0.4, pw / 2 + 0.4, 0, 0.06, pd / 2, pd / 2 + 0.4, skip=('-y',))

# ------------------------------------------------------------------ 5) REVAKLI BİNALAR ve KULELER (fotoğraf 2, 4, 5, 7)
rv = Part('revaklar'); G = D['GALLERY']
def panel_down(part, m, c, sa, se, rot):
    ca, sa_ = math.cos(rot), math.sin(rot)
    loc = [(-sa / 2, -se / 2), (sa / 2, -se / 2), (sa / 2, se / 2), (-sa / 2, se / 2)]
    pts = [(c[0] + a * ca + e * sa_, c[1], c[2] - a * sa_ + e * ca) for a, e in loc]
    part.quad_n(m, pts, (0, -1, 0), [(0, 0), (1, 0), (1, 1), (0, 1)])
def vplane(part, m, c, w, h, rot, uv=True):
    n = (math.sin(rot), 0, math.cos(rot)); t = (math.cos(rot), 0, -math.sin(rot))
    pts = [(c[0] - t[0] * w / 2, c[1] - h / 2, c[2] - t[2] * w / 2), (c[0] + t[0] * w / 2, c[1] - h / 2, c[2] + t[2] * w / 2),
           (c[0] + t[0] * w / 2, c[1] + h / 2, c[2] + t[2] * w / 2), (c[0] - t[0] * w / 2, c[1] + h / 2, c[2] - t[2] * w / 2)]
    part.quad_n(m, pts, n, [(0, 0), (1, 0), (1, 1), (0, 1)] if uv else None)
T = D['TOWER']; PH = G['pillar'] / 2
def under_roof(p, y):
    # nokta bir binanın (revak dahil) çatı izdüşümünde ve saçak yüksekliğinin altında mı
    PO = G['porch']
    for bd in D['buildings']:
        w, h, d_ = bd['size']; X, _, Z = bd['pos']; along = bd['portico'] != '+x'; sg = -1 if bd['portico'] == '-z' else 1
        sx = w + 2 * PH + 1 if along else w + PO + 1; sz_ = d_ + PO + 1 if along else d_ + 2 * PH + 1
        cx, cz = (X, Z + sg * PO / 2) if along else (X + PO / 2, Z)
        if abs(p[0] - cx) < sx / 2 and abs(p[1] - cz) < sz_ / 2 and y < h + 0.25: return True
    return False
def tower_box(t):
    # kule, içinde durduğu binanın ucuyla aynı hizadaysa binanın uzatılmış ucuna (köşe payesinin dış yüzüne) kadar genişler
    x, _, z = t['pos']; bx = [x - T['w'] / 2, x + T['w'] / 2, z - T['d'] / 2, z + T['d'] / 2]
    for bd in D['buildings']:
        w, _, d_ = bd['size']; X, _, Z = bd['pos']; along = bd['portico'] != '+x'
        if not (X - w / 2 - 0.1 <= x <= X + w / 2 + 0.1 and Z - d_ / 2 - 0.1 <= z <= Z + d_ / 2 + 0.1): continue
        if along:
            if abs(bx[0] - (X - w / 2)) < 0.2: bx[0] -= PH
            if abs(bx[1] - (X + w / 2)) < 0.2: bx[1] += PH
        else:
            if abs(bx[2] - (Z - d_ / 2)) < 0.2: bx[2] -= PH
            if abs(bx[3] - (Z + d_ / 2)) < 0.2: bx[3] += PH
    return bx
TBOX = [tower_box(t) for t in D['towers']]
def in_tower(c, m=0.3): return any(b[0] - m < c[0] < b[1] + m and b[2] - m < c[2] < b[3] + m for b in TBOX)
for bd in D['buildings']:
    w, h, d_ = bd['size']; x, _, z = bd['pos']; along = bd['portico'] != '+x'; sg = -1 if bd['portico'] == '-z' else 1
    ph = h - G['slab']
    # uçlar köşe payesinin dış yüzüne kadar uzar: paye yapıdan dışarı taşmaz, saçak ve tavan kirişi payeyi örter
    ex, ez = (PH, 0) if along else (0, PH)
    rv.box('tas', x - w / 2 - ex, x + w / 2 + ex, 0, ph, z - d_ / 2 - ez, z + d_ / 2 + ez, skip=('-y', '+y'))
    rv.box('traverten', x - w / 2 - 0.1 - ex, x + w / 2 + 0.1 + ex, 0, 0.5, z - d_ / 2 - 0.1 - ez, z + d_ / 2 + 0.1 + ez, skip=('-y', '+y'))
    pil = [pp for pp in bd['parts'] if pp['kind'] == 'pillar']
    for pp in bd['parts']:
        k, c, s = pp['kind'], pp['pos'], pp['scale']
        if k in ('window', 'sill') and in_tower(c): continue          # kule cephesine düşen revak penceresi yok (müze kapısı vb. düz taşa oturur)
        if k == 'pillar': rv.cbox('revak_paye', c, s, skip=('-y', '+y'))
        elif k in ('floor', 'ceiling'):
            # revak tavanı ve döşemesi: uzunlukta payelerin dış yüzleri arası, derinlikte duvardan payenin dış yüzüne
            if along:
                po = max(p['pos'][2] for p in pil) + PH if sg > 0 else min(p['pos'][2] for p in pil) - PH; wall = z + sg * d_ / 2
                a, b = sorted((wall, po)); c2, s2 = (c[0], c[1], (a + b) / 2), (w + 2 * PH, s[1], b - a)
            else:
                po = max(p['pos'][0] for p in pil) + PH; wall = x + w / 2
                c2, s2 = ((wall + po) / 2, c[1], c[2]), (po - wall, s[1], d_ + 2 * PH)
            if k == 'floor': rv.cbox('traverten_sicak', c2, s2, skip=('-y',))
            else: rv.cbox('tas', c2, s2, mats={'-y': 'tavan_aski', '+y': 'tas'})
        elif k == 'sill':
            # beyaz mermer söve: pencere çevresinde kalın çerçeve, içe doğru derin
            rv.cbox('beyaz_mermer', c, s)
        elif k == 'window':
            # söve levhasının 3 cm önünde (aynı derinlikte z-fighting olmasın)
            r_ = pp['rotY']; vplane(rv, 'pencere', (c[0] + math.sin(r_) * 0.03, c[1], c[2] + math.cos(r_) * 0.03), s[0], s[1], r_)
        elif k == 'panel': panel_down(rv, 'kilim', c, s[0], s[2], pp['rotY'])
        elif k == 'mat': rv.cbox('koyu_tas', c, s, skip=('-y',))
    # çatı: revak dahil gri kırma çatı (fotoğraf 5), altında taş saçak silmesi
    PO = G['porch']
    sx = w + 2 * PH + 1 if along else w + PO + 1; sz_ = d_ + PO + 1 if along else d_ + 2 * PH + 1
    cxr, czr = (x, z + sg * PO / 2) if along else (x + PO / 2, z)
    rv.box('traverten', cxr - sx / 2, cxr + sx / 2, h - 0.05, h + 0.25, czr - sz_ / 2, czr + sz_ / 2, skip=('+y',))
    hip(rv, 'cati', cxr - sx / 2, cxr + sx / 2, czr - sz_ / 2, czr + sz_ / 2, h + 0.25, 3.0)
kl = Part('kuleler')
for t, (X0, X1, Z0, Z1) in zip(D['towers'], TBOX):
    x, _, z = t['pos']; free = 'h' in t; Tr = {**T, 'h': t['h'], 'roofH': 3.0} if free else T   # girişteki iki kule 7,20 m
    kl.box('tas', X0, X1, 0, Tr['h'] - 0.6, Z0, Z1, skip=('-y', '+y'))
    kl.box('traverten', X0 - 0.12, X1 + 0.12, 0, 0.6, Z0 - 0.12, Z1 + 0.12, skip=('-y', '+y'))
    kl.box('traverten', X0 - 0.4, X1 + 0.4, Tr['h'] - 0.6, Tr['h'], Z0 - 0.4, Z1 + 0.4)
    # piramit çatı + mızrak
    yb_ = Tr['h']; yt = Tr['h'] + Tr['roofH']
    x, z = (X0 + X1) / 2, (Z0 + Z1) / 2; hx_, hz_ = (X1 - X0) / 2, (Z1 - Z0) / 2   # genişleyen kutunun ortası (pencereler ve çatı buna göre)
    A = [(X0 - 0.3, yb_, Z0 - 0.3), (X1 + 0.3, yb_, Z0 - 0.3), (X1 + 0.3, yb_, Z1 + 0.3), (X0 - 0.3, yb_, Z1 + 0.3)]
    for i in range(4): kl.poly('cati', [A[(i + 1) % 4], A[i], (x, yt, z)])
    kl.lathe('bronz', [(0, 0), (0.12, 0), (0.1, 1.2), (0.0, 2.0)], (x, yt - 0.1, z), 8)
    # dört yüzde dar uzun pencere; revak çatısı altına düşen yüz (müze kapısının üstü) atlanır, yoksa pencere revak tavanına gömülür
    for rot in (0, math.pi / 2, math.pi, -math.pi / 2):
        n = (math.sin(rot), 0, math.cos(rot))
        c = (x + n[0] * (hx_ + 0.02), Tr['h'] * 0.6, z + n[2] * (hz_ + 0.02))
        if free and n[0] * (1 if t['pos'][0] < 0 else -1) > 0.5: continue   # kapı yüzü
        if under_roof((c[0] + n[0] * 1.5, c[2] + n[2] * 1.5), c[1] - 1.5): continue
        vplane(kl, 'pencere', c, 1.1, 2.8, rot)
        c2 = (x + n[0] * (hx_ + 0.04), Tr['h'] * 0.6, z + n[2] * (hz_ + 0.04))
        for dy, hh_ in ((-1.45, 0.12), (1.45, 0.12)):
            kl.cbox('beyaz_mermer', (c2[0], c2[1] + dy, c2[2]), (1.3 if abs(n[2]) > 0.5 else 0.1, hh_, 0.1 if abs(n[2]) > 0.5 else 1.3))

    # saçağın altında kuleyi dört yandan saran testere dişi bordür (Selçuklu taş işçiliği) ve silmesi
    yf = Tr['h'] - 1.05
    kl.box('traverten', X0 - 0.1, X1 + 0.1, yf - 0.14, yf, Z0 - 0.1, Z1 + 0.1)
    def tooth(ax, a, s):   # üçgen prizma diş; ax: dişin bulunduğu yüz
        p = {'z': lambda u, o: (u, (Z1 if s > 0 else Z0) + s * o), 'x': lambda u, o: ((X1 if s > 0 else X0) + s * o, u)}[ax]
        (x0, z0), (x1, z1), (x2, z2) = p(a - 0.17, 0), p(a, 0.17), p(a + 0.17, 0); nv = (0, 0, s) if ax == 'z' else (s, 0, 0)
        kl.quad_n('traverten', [(x0, yf, z0), (x1, yf, z1), (x1, yf + 0.45, z1), (x0, yf + 0.45, z0)], nv)
        kl.quad_n('traverten', [(x1, yf, z1), (x2, yf, z2), (x2, yf + 0.45, z2), (x1, yf + 0.45, z1)], nv)
    for s in (-1, 1):
        for ax, a0, a1 in (('z', X0, X1), ('x', Z0, Z1)):
            if under_roof(((a0 + a1) / 2, (Z1 if s > 0 else Z0) + s * 1.5) if ax == 'z' else ((X1 if s > 0 else X0) + s * 1.5, (a0 + a1) / 2), yf - 1.2): continue
            k = int((a1 - a0) / 0.36)
            for i in range(k): tooth(ax, a0 + (i + 0.5) * (a1 - a0) / k, s)
            # çörtenler: köşelere yakın taş oluklar
            for f in (0.12, 0.88):
                u = a0 + (a1 - a0) * f; o = (Z1 if s > 0 else Z0) if ax == 'z' else (X1 if s > 0 else X0); lo_, hi_ = sorted((o, o + s * 0.75))
                if ax == 'z': kl.box('traverten', u - 0.13, u + 0.13, yf - 0.75, yf - 0.5, lo_, hi_)
                else: kl.box('traverten', lo_, hi_, yf - 0.75, yf - 0.5, u - 0.13, u + 0.13)
    if free:   # yola bakan yüzde mermer söveli kapı, üstünde hafifletme kemeri, önünde iki basamak (fotoğraflar)
        s = 1 if x < 0 else -1; o = X1 if s > 0 else X0; dz_ = z - 1.6
        def bx(m, d0, d1, y0, y1, z0, z1):
            a, b = sorted((o + s * d0, o + s * d1)); kl.box(m, a, b, y0, y1, z0, z1)
        bx('demir', 0, 0.04, 0.3, 3.3, dz_ - 0.95, dz_ + 0.95)
        for q in (-1, 1): bx('beyaz_mermer', 0, 0.2, 0.3, 3.3, *sorted((dz_ + q * 0.95, dz_ + q * 1.4)))
        bx('beyaz_mermer', 0, 0.24, 3.3, 3.8, dz_ - 1.5, dz_ + 1.5)
        bx('traverten', 0, 1.2, 0, 0.15, dz_ - 1.7, dz_ + 1.7); bx('traverten', 0, 0.8, 0.15, 0.3, dz_ - 1.5, dz_ + 1.5)
        for i in range(9):   # yelpaze kemer taşları
            a0, a1 = [math.pi * (0.18 + 0.64 * v / 9) for v in (i + 0.05, i + 0.95)]
            pt = lambda a, r: (o + s * 0.09, 2.75 + r * math.sin(a), dz_ + r * math.cos(a))
            kl.quad_n('traverten', [pt(a0, 1.55), pt(a1, 1.55), pt(a1, 2.05), pt(a0, 2.05)], (s, 0, 0))

# ------------------------------------------------------------------ 6) ASLANLI YOL (fotoğraf 9)
yl = Part('yol'); LR = D['LION_ROAD']; LP = D['LION_PED']
EN = D['ENTRY']; rz0, rz1 = EN['z0'], LR['startZ'] + 19
yl.quad_n('yol', [(LR['x'] - LR['width'] / 2, 0.04, rz0), (LR['x'] + LR['width'] / 2, 0.04, rz0), (LR['x'] + LR['width'] / 2, 0.04, rz1), (LR['x'] - LR['width'] / 2, 0.04, rz1)], (0, 1, 0))
for s in (-1, 1):
    xe = LR['x'] + s * LR['width'] / 2
    a, b = sorted((xe, xe + s * 0.45))
    yl.box('traverten', a, b, 0, 0.16, rz0, rz1, skip=('-y',))             # bordür
    a, b = sorted((xe - s * 0.35, xe))
    yl.box('koyu_tas', a, b, 0.0, 0.045, rz0, rz1, skip=('-y',))           # ızgaralı su oluğu
    wx = LR['x'] + s * (LR['width'] / 2 + 6.3)
    yl.box('traverten', wx - 0.5, wx + 0.5, 0, 0.7, LR['startZ'] - LR['length'] + 0.5, LR['startZ'] - 2, skip=('-y',))   # alçak yan duvar
for p in D['lionPedestals']:
    yl.box('tas', p[0] - LP['across'] / 2, p[0] + LP['across'] / 2, 0, 0.14, p[2] - LP['along'] / 2, p[2] + LP['along'] / 2, skip=('-y',), mats={'+y': 'traverten'})
for l in D['lions']:
    x, _, z = l['pos']
    yl.box('tas', x - (LP['across'] - 0.3) / 2, x + (LP['across'] - 0.3) / 2, 0.14, 0.9, z - 1.4, z + 1.4, skip=('-y',), mats={'+y': 'traverten'})
    yl.box('traverten', x - 2.175, x + 2.175, 0.9, 1.02, z - 0.775, z + 0.775, skip=('-y',))

# heykel gruplarının kaideleri (heykeller ayrı GLB: heykeller_build.py)
SP = D['STATUE_PED']
for st in D['STATUES']:
    x, _, z = st['pos']; a, b = SP['across'] / 2, SP['along'] / 2
    yl.box('tas', x - a, x + a, 0, SP['h'] - 0.18, z - b, z + b, skip=('-y', '+y'))
    yl.box('traverten', x - a - 0.08, x + a + 0.08, SP['h'] - 0.18, SP['h'], z - b - 0.08, z + b + 0.08)
    yl.box('traverten', x - a + 0.15, x + a - 0.15, SP['h'], SP['h'] + 0.15, z - b + 0.3, z + b - 0.3, skip=('-y',))
# kuleler arası giriş sahanlığı, 26 basamak, yan duvarlar ve alttaki düzlük
hw, z0 = EN['halfW'], EN['z0']; re = LR['startZ'] - LR['length']
for s in (-1, 1):
    a, b = sorted((LR['x'] + s * (LR['width'] / 2 + 0.45), LR['x'] + s * 22.4))
    yl.quad_n('traverten', [(a, 0.03, z0), (b, 0.03, z0), (b, 0.03, re + 0.5), (a, 0.03, re + 0.5)], (0, 1, 0))
    a, b = sorted((LR['x'] + s * 14.9, LR['x'] + s * 22.4)); yl.box('tas', a, b, -4.6, 0.6, z0 - 0.5, z0, skip=('-y',), mats={'+y': 'traverten'})   # istinat duvarı
nst, rs, tr = EN['steps'], EN['rise'], EN['tread']; zb = z0 - nst * tr
for i in range(nst):
    y1 = -i * rs + 0.03; za = z0 - i * tr
    yl.quad_n('basamak', [(-hw, y1 - rs, za), (hw, y1 - rs, za), (hw, y1, za), (-hw, y1, za)], (0, 0, -1))
    yl.quad_n('basamak', [(-hw, y1 - rs, za - tr), (hw, y1 - rs, za - tr), (hw, y1 - rs, za), (-hw, y1 - rs, za)], (0, 1, 0))
for s in (-1, 1):
    a, b = sorted((s * hw, s * (hw + 0.9))); yl.box('tas', a, b, -4.6, 0.6, zb, z0, skip=('-y',), mats={'+y': 'traverten'})
yl.quad_n('traverten', [(-hw - 4, -nst * rs + 0.03, zb - 18), (hw + 4, -nst * rs + 0.03, zb - 18), (hw + 4, -nst * rs + 0.03, zb), (-hw - 4, -nst * rs + 0.03, zb)], (0, 1, 0))

# ------------------------------------------------------------------ nesneleri kur
objs = {p.name: build(p) for p in (mz, gc, mr, hl, md, rv, kl, yl)}
for o in objs.values():
    for poly in o.data.polygons: poly.use_smooth = False
print({k: len(v.data.polygons) for k, v in objs.items()})

# ------------------------------------------------------------------ Şeref Holü ışık haritası (isteğe bağlı)
# ışık haritası UV'si (ikinci UV, glTF'te TEXCOORD_1) her derlemede aynı şekilde kurulur; pişirme yalnız BAKE=1 ile
RES = int(os.environ.get('RES', '2048'))
if 'hol' in objs:
    hall = objs['hol']
    uv2 = hall.data.uv_layers.new(name='Lightmap'); hall.data.uv_layers.active = uv2
    bpy.context.view_layer.objects.active = hall
    for o in sc.objects: o.select_set(o is hall)
    # her yüz kendi düzlemine açılır, aynı doku yoğunluğunda raf paketlemesiyle 0..1 alanına yerleşir
    bm = bmesh.new(); bm.from_mesh(hall.data); lm = bm.loops.layers.uv['Lightmap']
    rects = []
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda k: abs(n[k])); u_, v_ = [k for k in range(3) if k != ax]
        pts = [(l.vert.co[u_], l.vert.co[v_]) for l in f.loops]
        mu, mv = min(p[0] for p in pts), min(p[1] for p in pts)
        w = max(p[0] for p in pts) - mu; h = max(p[1] for p in pts) - mv
        rects.append((f, u_, v_, mu, mv, max(w, 0.05), max(h, 0.05)))
    rects.sort(key=lambda r: -r[6])
    PAD = 3.0 / RES
    def place(sc_):
        x = y = rowh = 0.0; out = []
        for r in rects:
            w, h = r[5] * sc_, r[6] * sc_
            if x + w + PAD > 1: x = 0; y += rowh + PAD; rowh = 0
            out.append((x + PAD / 2, y + PAD / 2)); x += w + PAD; rowh = max(rowh, h)
        return out if y + rowh + PAD <= 1 else None
    lo, hi = 1e-4, 1.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if place(mid): lo = mid
        else: hi = mid
    pos = place(lo); print('lightmap texel/m', round(lo * RES, 1))
    for (f, u_, v_, mu, mv, w, h), (ox, oy) in zip(rects, pos):
        for l in f.loops: l[lm].uv = (ox + (l.vert.co[u_] - mu) * lo, oy + (l.vert.co[v_] - mv) * lo)
    bm.to_mesh(hall.data); bm.free()
    hall.data.uv_layers.active = hall.data.uv_layers['UVMap']

# ------------------------------------------------------------------ dış parçaların ortam kapanması (AO) atlası
# hol dışındaki bütün parçalar tek ortak ikinci UV'de (Lightmap → TEXCOORD_1) paketlenir; AO yalnız AO=1 ile pişirilir.
# Geometri değişirse AO=1 ile yeniden pişirilmeli (UV her derlemede aynı şekilde yeniden kurulur).
EXT = [o for k, o in objs.items() if k != 'hol'] if os.environ.get('AO') else []
AO_RES = int(os.environ.get('AO_RES', '4096'))
for o in sc.objects: o.select_set(o in EXT)
if EXT: bpy.context.view_layer.objects.active = EXT[0]
for o in EXT:
    l_ = o.data.uv_layers.new(name='Lightmap'); o.data.uv_layers.active = l_
if EXT:
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=4.0 / AO_RES, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
if os.environ.get('AO'):
    from PIL import Image, ImageFilter
    world = bpy.data.worlds.new('AOW'); sc.world = world; world.light_settings.distance = float(os.environ.get('AO_DIST', '5'))
    aoimg = bpy.data.images.new('dis_ao', AO_RES, AO_RES, float_buffer=False)
    nodes = []
    for o in EXT:
        for m in o.data.materials:
            if any(n.image == aoimg for n, _ in nodes if n.id_data == m.node_tree): continue
            n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = aoimg; m.node_tree.nodes.active = n; nodes.append((n, m))
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('AO_SAMPLES', '48')); sc.cycles.use_denoising = False
    sc.render.bake.margin = 8; sc.render.bake.use_selected_to_active = False
    import time; t0 = time.time()
    bpy.ops.object.bake(type='AO', use_clear=True, uv_layer='Lightmap')
    print('AO BAKE s', round(time.time() - t0, 1))
    px = np.array(aoimg.pixels[:], dtype=np.float32).reshape(AO_RES, AO_RES, 4)[..., 0]
    im = Image.fromarray((np.flipud(np.clip(px, 0, 1)) * 255 + 0.5).astype(np.uint8), 'L').filter(ImageFilter.MedianFilter(3))
    im.save(os.path.join(os.path.dirname(os.path.abspath(OUT)), 'dis-ao.webp'), quality=82, method=6)
    for n, m in nodes: m.node_tree.nodes.remove(n)
for o in EXT: o.data.uv_layers.active = o.data.uv_layers['UVMap']

if os.environ.get('BAKE'):
    for o in sc.objects: o.select_set(o is hall)
    bpy.context.view_layer.objects.active = hall
    SAMPLES = int(os.environ.get('SAMPLES', '96'))
    hall.data.uv_layers.active = hall.data.uv_layers['Lightmap']
    # ışık kaynakları: yan oyuklar (malzemesi ışıyan), kapılar ve arka pencere (dışarıdan gelen gün ışığı)
    def emitter(name, pts, col, strength):
        me = bpy.data.meshes.new(name); me.from_pydata([g2b(p) for p in pts], [], [list(range(len(pts)))])
        ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
        em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
        em.inputs['Color'].default_value = (*col, 1); em.inputs['Strength'].default_value = strength
        nt.links.new(em.outputs[0], out.inputs[0]); me.materials.append(m); return ob
    tmp = []
    for zc, w, h in ((0, door['w'], door['h']), (-sdoor['z'], sdoor['w'], sdoor['h']), (sdoor['z'], sdoor['w'], sdoor['h'])):
        tmp.append(emitter('kapi', [(hx0 - 3.0, FL, zc - w / 2), (hx0 - 3.0, FL, zc + w / 2), (hx0 - 3.0, fy + h, zc + w / 2), (hx0 - 3.0, fy + h, zc - w / 2)], (1.0, 0.96, 0.88), 6.0))
    tmp.append(emitter('pencere', [(hx1 + 0.3, fy + win['y0'], win['halfW']), (hx1 + 0.3, fy + win['y0'], -win['halfW']), (hx1 + 0.3, fy + win['y1'], -win['halfW']), (hx1 + 0.3, fy + win['y1'], win['halfW'])], (0.86, 0.94, 1.0), 9.0))
    for s in (-1, 1):
        for x in gwx: tmp.append(emitter('galeri', [(x - 0.75, fy + gw['y0'], s * (HI + 0.05)), (x + 0.75, fy + gw['y0'], s * (HI + 0.05)), (x + 0.75, fy + gw['y1'], s * (HI + 0.05)), (x - 0.75, fy + gw['y1'], s * (HI + 0.05))], (1.0, 0.96, 0.88), 9.0))
        # meşale çanaklarının duvarı yıkayan ılık ışığı
        for x in xs[2:8]: tmp.append(emitter('mesale', [(x - 0.3, fy + 2.75, s * (wz - 1.0)), (x + 0.3, fy + 2.75, s * (wz - 1.0)), (x + 0.3, fy + 2.75, s * (wz - 0.5)), (x - 0.3, fy + 2.75, s * (wz - 0.5))], (1.0, 0.82, 0.55), 14.0))
    for o in sc.objects:
        if o.name not in ('hol',) and o not in tmp: o.hide_render = True
    world = bpy.data.worlds.new('W'); sc.world = world; world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0
    img = bpy.data.images.new('lightmap', RES, RES, float_buffer=True)
    for m in hall.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = False
    sc.render.bake.margin = 16; sc.render.bake.use_selected_to_active = False
    import time; t0 = time.time()
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True, uv_layer='Lightmap')
    print('BAKE s', round(time.time() - t0, 1))
    px = np.array(img.pixels[:], dtype=np.float32).reshape(RES, RES, 4)[..., :3]
    lum = px.mean(axis=2); nz = lum[lum > 1e-4]; p99 = float(np.percentile(nz, 99.5)); scale = 1.0 / p99
    out = np.clip(px * scale, 0, 1) ** (1 / 2.2)
    from PIL import Image, ImageFilter
    im = Image.fromarray((np.flipud(out) * 255 + 0.5).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    lmdir = os.path.dirname(os.path.abspath(OUT))
    im.save(os.path.join(lmdir, 'hol-lightmap.jpg'), quality=88, subsampling=0)
    json.dump({'scale': scale}, open(os.path.join(lmdir, 'hol-lightmap.json'), 'w'))
    for m in hall.data.materials:
        for n in [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image == img]: m.node_tree.nodes.remove(n)
    for o in tmp: bpy.data.objects.remove(o)
    hall.data.uv_layers.active = hall.data.uv_layers['UVMap']

# ------------------------------------------------------------------ dışa aktar
for o in sc.objects: o.select_set(o.name in objs)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(OUT), export_format='GLB', use_selection=True, export_materials='EXPORT', export_image_format='AUTO',
                          export_normals=True, export_texcoords=True, export_apply=False, export_yup=True)
if os.environ.get('BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['BLEND']))
print('OK', OUT)
