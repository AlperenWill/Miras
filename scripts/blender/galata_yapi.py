"""Galata Blender betiklerinin ortak parçaları: malzemeye göre yüz toplayan yapıcı (Builder), dönüşümler, malzeme tablosu, ağa çevirme.
Koordinatlar three.js'teki gibidir (x doğu, y yukarı, z güney)."""
import bpy, bmesh, math
import numpy as np

TILE = dict(tas=3.0, tugla=1.2, parke=2.16, balik=1.2, cakil=0.5, ahsap=2.16)
pi, sin, cos = math.pi, math.sin, math.cos
V = lambda *a: np.array(a, float)

# renk (doğrusal değil, sRGB), pürüzlülük, metal
MATS = {
    'tas': ('#a89a84', .95, 0), 'tugla': ('#c39a80', .95, 0), 'parke': ('#b98d5a', .42, 0), 'balik': ('#a9804f', .42, 0), 'cakil': ('#e4ded2', 1, 0),
    'siva': ('#e6dfd0', .95, 0), 'tavan': ('#ece6da', 1, 0), 'beyaz': ('#ebe7de', .55, 0), 'celik': ('#3d3e42', .45, .35), 'gri': ('#5c5f66', .42, .6),
    'altin': ('#c79a45', .3, .9), 'kil': ('#b0744f', .9, 0), 'kilacik': ('#c8a987', .9, 0), 'mermer': ('#d8d0c0', .6, 0), 'ahsap': ('#c2935a', .5, 0), 'koyuahsap': ('#5e3d26', .55, 0),
    'kirmizi': ('#b3241f', .8, 0), 'siyah': ('#232327', .5, 0), 'cerceve': ('#1f2f29', .5, 0), 'demir': ('#4a3a30', .75, .3), 'mor': ('#5a4a52', .8, 0), 'ten': ('#d9c7ae', .8, 0),
    'yesil': ('#5f7a45', 1, 0), 'mavi': ('#3f6485', .7, 0), 'krom': ('#b9bcc0', .25, .9), 'seramik': ('#e9e4d6', .3, 0), 'turkuaz': ('#2f8a93', .3, 0),
    'kubbe': ('#a39684', .95, 0), 'cam': ('#dfeaec', .05, 0), 'isik': ('#fff1d8', 1, 0),
    'lake': ('#efece5', .3, 0), 'sergipano': ('#6b5d55', .7, 0), 'pirinc': ('#cba24f', .3, .9), 'ahsapkutu': ('#b9712f', .5, 0), 'camkenar': ('#93bfb0', .3, 0),
}
col = lambda h: [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)] + [1]


class Builder:
    """Yüzleri malzemeye göre toplar. `out`: yüzün bakması gereken yön için referans (merkezden dışarı / noktaya doğru)."""
    def __init__(s): s.v, s.f, s.uv, s.m, s.sm, s.T = [], [], [], [], [], [np.eye(4)]
    def push(s, M): s.T.append(s.T[-1] @ M)
    def pop(s): s.T.pop()
    def face(s, mat, pts, uvs=None, out=None, toward=None, smooth=False):
        P = [np.array(p, float) for p in pts]
        n = np.zeros(3)
        for a, b in zip(P, P[1:] + P[:1]): n += np.cross(a, b)
        if np.linalg.norm(n) < 1e-10: return
        c = sum(P) / len(P); d = (c - out) if out is not None else (toward - c) if toward is not None else n
        if uvs is None:
            k = int(np.argmax(np.abs(n))); ax = [(2, 1), (0, 2), (0, 1)][k]; uvs = [(p[ax[0]], p[ax[1]]) for p in P]
        t = TILE.get(mat)
        if t: uvs = [(u / t, w / t) for u, w in uvs]
        if np.dot(n, d) < 0: P, uvs = P[::-1], list(uvs)[::-1]
        i = len(s.v); M = s.T[-1]
        s.v += [(M @ np.append(p, 1))[:3] for p in P]; s.f.append(list(range(i, i + len(P)))); s.uv.append(list(uvs)); s.m.append(mat); s.sm.append(smooth)
    def box(s, mat, c, size, rot=(0, 0, 0), skip=''):
        s.push(tr(*c) @ rx(rot[0]) @ ry(rot[1]) @ rz(rot[2])); w, h, d = [k / 2 for k in size]; O = V(0, 0, 0)
        for key, q in dict(r=[(w, -h, -d), (w, h, -d), (w, h, d), (w, -h, d)], l=[(-w, -h, -d), (-w, h, -d), (-w, h, d), (-w, -h, d)], t=[(-w, h, -d), (w, h, -d), (w, h, d), (-w, h, d)],
                           b=[(-w, -h, -d), (w, -h, -d), (w, -h, d), (-w, -h, d)], f=[(-w, -h, d), (w, -h, d), (w, h, d), (-w, h, d)], k=[(-w, -h, -d), (w, -h, -d), (w, h, -d), (-w, h, -d)]).items():
            if key not in skip: s.face(mat, q, out=O)
        s.pop()
    def quad(s, mat, c, w, h, rot=(0, 0, 0), uv=(0, 0, 1, 1)):
        """Resim düzlemi (+z'ye bakar), UV 0..1"""
        s.push(tr(*c) @ rx(rot[0]) @ ry(rot[1]) @ rz(rot[2])); u0, v0, u1, v1 = uv
        s.face(mat, [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], toward=V(0, 0, 9)); s.pop()
    def lathe(s, mat, prof, c=(0, 0, 0), seg=24, rot=(0, 0, 0), a0=0, a1=2 * pi, inward=False, uv01=False):
        s.push(tr(*c) @ rx(rot[0]) @ ry(rot[1]) @ rz(rot[2])); L = [0]
        for p, q in zip(prof, prof[1:]): L.append(L[-1] + math.dist(p, q))
        n = max(3, int(round(seg * (a1 - a0) / (2 * pi))))
        for (r0, y0), (r1, y1), l0, l1 in zip(prof, prof[1:], L, L[1:]):
            nr, ny = (y1 - y0), -(r1 - r0)                     # profil yukarı doğru yazılırsa dışa bakan normal
            for k in range(n):
                t0, t1 = a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n; tm = (t0 + t1) / 2
                q = [(r0 * cos(t0), y0, r0 * sin(t0)), (r0 * cos(t1), y0, r0 * sin(t1)), (r1 * cos(t1), y1, r1 * sin(t1)), (r1 * cos(t0), y1, r1 * sin(t0))]
                m = max(r0, r1); U = [(1 - k / n, l0 / L[-1]), (1 - (k + 1) / n, l0 / L[-1]), (1 - (k + 1) / n, l1 / L[-1]), (1 - k / n, l1 / L[-1])] if uv01 else [(t0 * m, l0), (t1 * m, l0), (t1 * m, l1), (t0 * m, l1)]
                keep = [i for i in range(4) if not ((r0 < 1e-6 and i == 1) or (r1 < 1e-6 and i == 3))]
                d = V(nr * cos(tm), ny, nr * sin(tm)) * (-1 if inward else 1); qq = [q[i] for i in keep]; cc = sum(V(*p) for p in qq) / len(qq)
                s.face(mat, qq, [U[i] for i in keep], toward=cc + d, smooth=True)
        s.pop()
    def cyl(s, mat, c, r, h, seg=20, rot=(0, 0, 0), r1=None, caps=True):
        r1 = r if r1 is None else r1; p = [(r, -h / 2), (r1, h / 2)]
        s.lathe(mat, ([(0, -h / 2)] if caps else []) + p + ([(0, h / 2)] if caps else []), c, seg, rot)
    def tube(s, mat, pts, r, seg=6, closed=False):
        P = [V(*p) for p in pts]; n = len(P); rings = []
        for i in range(n):
            a, b = (P[(i - 1) % n], P[(i + 1) % n]) if closed else (P[max(0, i - 1)], P[min(n - 1, i + 1)])
            t = (b - a) / (np.linalg.norm(b - a) + 1e-9); u = np.cross(t, V(0, 1, 0) if abs(t[1]) < .95 else V(1, 0, 0)); u /= np.linalg.norm(u); w = np.cross(t, u)
            rings.append([P[i] + r * (cos(k / seg * 2 * pi) * u + sin(k / seg * 2 * pi) * w) for k in range(seg)])
        for i in range(n if closed else n - 1):
            j = (i + 1) % n; o = (P[i] + P[j]) / 2
            for k in range(seg): s.face(mat, [rings[i][k], rings[i][(k + 1) % seg], rings[j][(k + 1) % seg], rings[j][k]], out=o, smooth=True)
        if not closed:
            for ring, o in ((rings[0], P[1]), (rings[-1], P[-2])): s.face(mat, ring, out=o)
    def prism(s, mat, poly, y0, y1, top=None):
        """Yatay çokgenin (x, z) dik uzatması"""
        c = V(np.mean([p[0] for p in poly]), (y0 + y1) / 2, np.mean([p[1] for p in poly]))
        for a, b in zip(poly, poly[1:] + poly[:1]):
            m = V((a[0] + b[0]) / 2, c[1], (a[1] + b[1]) / 2); e = V(b[1] - a[1], 0, a[0] - b[0]); e = e if np.dot(e, m - c) > 0 else -e; L = math.dist(a, b)
            s.face(mat, [(a[0], y0, a[1]), (b[0], y0, b[1]), (b[0], y1, b[1]), (a[0], y1, a[1])], [(0, y0), (L, y0), (L, y1), (0, y1)], toward=m + e)
        s.face(top or mat, [(p[0], y1, p[1]) for p in poly], toward=c + V(0, 9, 0)); s.face(mat, [(p[0], y0, p[1]) for p in poly], toward=c - V(0, 9, 0))


def tr(x, y, z): M = np.eye(4); M[:3, 3] = x, y, z; return M
def _r(a, i, j): M = np.eye(4); M[i, i] = M[j, j] = cos(a); M[i, j] = -sin(a); M[j, i] = sin(a); return M
rx, ry, rz = (lambda a: _r(a, 1, 2)), (lambda a: _r(a, 2, 0)), (lambda a: _r(a, 0, 1))
def wall(a, r, y=0): return tr(cos(a) * r, y, sin(a) * r) @ ry(-a - pi / 2)          # +z merkeze, +x artan açı
def arc(x0, x1, spring, rad, k): return [(-rad * cos(i / k * pi), spring + rad * sin(i / k * pi)) for i in range(k + 1)]


# --------------------------------------------------------------------------- Blender
def material(name):
    m = bpy.data.materials.get(name)
    if m: return m
    c, r, me = (name[:7], .7, 0) if name[0] == '#' else MATS.get(name, ('#cbbfa8' if name.startswith('img') else '#5a4a52', .8, 0)); m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = col(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me; m.use_backface_culling = True
    return m


def mesh(name, B):
    if not B.f: return None
    me = bpy.data.meshes.new(name); me.from_pydata([(p[0], -p[2], p[1]) for p in B.v], [], B.f); names = sorted(set(B.m)); idx = {k: i for i, k in enumerate(names)}
    for k in names: me.materials.append(material(k))
    me.polygons.foreach_set('material_index', [idx[k] for k in B.m]); me.polygons.foreach_set('use_smooth', B.sm)
    uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', [c for f in B.uv for p in f for c in p]); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    # köşeleri yalnızca aynı malzemede birleştir: düzgün gölge için
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=math.radians(38)); me.update(); return o
