"""Nemrut Dağı — heykeller: beş baş, kartal, aslan ve doğu terasının oturan gövdeleri.
Biçimler uzaklık alanı (SDF) olarak yontulur, yürüyen küplerle ağa çevrilir, Blender ile sadeleştirilir; normaller ayrıntılı alandan alınır.
Herakles'in başı gerçek heykelin 3B taramasıdır: "Nemrut Statue CVRE", nahsangungoren, Sketchfab, CC BY 4.0 (sadeleştirildi, yeniden ölçeklendi).
Çalıştırma: python -I scripts/nemrut/heykel.py <herakles.glb> <public/nemrut>   (bpy, numpy, scipy, scikit-image)
Çıktı: heykel.bin + heykel.json  {ad: {v, i, o, s, m}} — köşe başına int16 konum×3, int8 normal×3, uint8 gölge (10 bayt); sonra uint16 dizin."""
import sys, json, numpy as np, bpy
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
GLB, OUT = sys.argv[1:3]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
class G:   # ızgara: x sağ, y yukarı, z ileri (izleyiciye)
    def __init__(s, lo, hi, d):
        s.lo, s.d = np.array(lo, np.float32), d; s.X, s.Y, s.Z = np.meshgrid(*[np.arange(a, b, d, dtype=np.float32) for a, b in zip(lo, hi)], indexing='ij'); s.R = np.random.default_rng(7)
    def ell(s, c, r): p = [(a - b) / q for a, b, q in zip((s.X, s.Y, s.Z), c, r)]; k0 = np.sqrt(sum(a * a for a in p)); k1 = np.sqrt(sum((a / q) ** 2 for a, q in zip(p, r))) + 1e-6; return k0 * (k0 - 1) / k1
    def cap(s, a, b, r1, r2=None):
        r2 = r1 if r2 is None else r2; a, b = np.array(a, np.float32), np.array(b, np.float32); v = b - a; t = np.clip(((s.X - a[0]) * v[0] + (s.Y - a[1]) * v[1] + (s.Z - a[2]) * v[2]) / (v @ v), 0, 1)
        return np.sqrt((s.X - a[0] - v[0] * t) ** 2 + (s.Y - a[1] - v[1] * t) ** 2 + (s.Z - a[2] - v[2] * t) ** 2) - (r1 + (r2 - r1) * t)
    def box(s, c, h, r=.03): q = [np.abs(a - b) - e + r for a, b, e in zip((s.X, s.Y, s.Z), c, h)]; return np.sqrt(sum(np.maximum(a, 0) ** 2 for a in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
    def rev(s, pts, cx=0, cz=0, sz=1.):   # döner gövde: [(y, yarıçap)…]
        y, r = zip(*pts); rho = np.sqrt((s.X - cx) ** 2 + ((s.Z - cz) / sz) ** 2); return np.maximum((rho - np.interp(s.Y, y, r)) * .85, np.maximum(y[0] - s.Y, s.Y - y[-1]))
    def noise(s, sig, seed=0): g = gaussian_filter(np.random.default_rng(seed).standard_normal(s.X.shape).astype(np.float32), sig / s.d); return g / g.std()
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def ss(a, b, k): return -su(-a, b, k)
def many(g, it, k=.03):
    o = None
    for d in it: o = d if o is None else su(o, d, k)
    return o
def face(g, wide=1., damage=0):
    w = wide; f = su(g.ell((0, .75, 0), (.66 * w, .86, .68)), g.ell((0, .36, .12), (.52 * w, .45, .53)), .14)
    f = su(f, g.rev([(-.42, .52), (.1, .47), (.6, .5)], 0, -.12, 1.), .10)
    for q in (-1, 1): f = su(f, g.ell((q * .33 * w, .52, .40), (.22, .22, .21)), .12)
    f = su(f, g.ell((0, .10, .585), (.17, .12, .12)), .10)
    for q in (-1, 1):
        f = ss(f, g.ell((q * .255, .795, .69), (.185, .095, .15)), .07)
        f = su(f, g.cap((q * .075, .925, .665), (q * .43, .905, .50), .045, .035), .05)
        f = su(f, g.ell((q * .25, .785, .545), (.13, .075, .082)), .012)
        f = su(f, many(g, [g.cap((q * .115, .79, .60), (q * .19, .855, .62), .022), g.cap((q * .19, .855, .62), (q * .31, .855, .59), .024), g.cap((q * .31, .855, .59), (q * .40, .78, .51), .02)], .02), .015)
        f = su(f, g.cap((q * .13, .755, .60), (q * .36, .73, .53), .017), .018)
        f = su(f, g.ell((q * .665 * w, .70, -.05), (.06, .19, .12)), .03)
    n = su(g.cap((0, .92, .65), (0, .55, .775), .05, .075), g.ell((0, .525, .785), (.088, .07, .085)), .04)
    for q in (-1, 1): n = su(n, g.ell((q * .09, .505, .70), (.058, .052, .075)), .03)
    if damage: n = np.maximum(n, (g.Z + .35 * (g.Y - .6) - .75 + .02 * g.noise(.05, 3)))
    f = su(f, n, .045)
    for q in (-1, 1): f = su(f, g.ell((q * .065, .365, .675), (.12, .034, .06)), .02); f = ss(f, g.cap((q * .05, .475, .755), (q * .06, .455, .70), .016), .01)
    f = su(f, g.ell((0, .285, .665), (.135, .042, .062)), .02); f = ss(f, g.cap((-.17, .327, .69), (.17, .327, .69), .017), .015); return ss(f, g.cap((0, .46, .745), (0, .40, .745), .018), .03)
def rough(g, f, seed, a=.012): return f + a * g.noise(.16, seed) + a * .35 * g.noise(.035, seed + 1)
def band(g, y0, y1, r, sz=1.04): return g.rev([(y0, r), (y1, r)], 0, 0, sz)
def lappets(g, f):
    for q in (-1, 1): f = su(f, g.box((q * .60, .58, -.20), (.075, .56, .34), .07), .09)
    return f
def studs(g, f, pts, r=.045): return su(f, many(g, [g.ell(p, (r, r, r)) for p in pts], .01), .012)
def pointed(g, tip, lean, seed):
    f = lappets(g, face(g, 1., 0)); P = [(1.02, .695), (1.30, .695), (1.55, .60), (1.85, .43), (2.2, .27), (tip, .12)]
    t = g.rev(P, lean * 0, 0, 1.03); f = su(f, t, .02); f = su(f, band(g, 1.0, 1.17, .712), .02)
    ys = np.linspace(1.28, tip - .12, 14); f = studs(g, f, [(0, y, np.interp(y, *zip(*P)) * 1.03 - .005) for y in ys], .05)
    f = ss(f, g.box((0, tip, -.0), (.6, .05, .6)), .03); return rough(g, f, seed)
def antiochos(): g = G((-.95, -.42, -.95), (.95, 2.68, 1.05), .021); return g, pointed(g, 2.62, 0, 11)
def apollon():
    g = G((-.95, -.42, -.95), (.95, 2.5, 1.05), .021); f = pointed(g, 2.42, 0, 21); c = []
    for q in (-1, 1):
        for i in range(7): a = .35 + i * .13; c.append(g.ell((q * (.50 + .16 * np.sin(a)), .98 - i * .10, .42 - i * .055), (.075, .065, .075)))
    return g, su(f, many(g, c, .02), .02)
def zeus(beard=True):
    g = G((-1., -.62, -.95), (1., 1.86, 1.1), .021); f = face(g, 1.05, 1); f = lappets(g, f)
    f = su(f, g.rev([(1.02, .72), (1.25, .70), (1.78, .55)], 0, 0, 1.03), .02); f = su(f, band(g, .99, 1.17, .725), .02)
    f = studs(g, f, [(.715 * np.sin(a), 1.08, .74 * np.cos(a)) for a in np.linspace(-1.9, 1.9, 17)], .055)
    m = None
    for q in (-1, 1):
        for a, b in (((q * .02, .43, .73), (q * .17, .37, .69)), ((q * .17, .37, .69), (q * .30, .20, .60))): d = g.cap(a, b, .055, .045); m = d if m is None else su(m, d, .03)
    f = su(f, m, .02); b = g.ell((0, .05, .30), (.56, .55, .42)); cu = .035 * np.sin(g.X * 24 + 2.2 * np.sin(g.Y * 13)) * np.sin(g.Y * 15 + 1.2 * np.sin(g.X * 17))
    mask = np.maximum(b + cu, g.Y - np.where(np.abs(g.X) < .24, .23, .23 + (np.abs(g.X) - .24) * 1.5)); f = su(f, mask, .03)
    if not beard: f = np.maximum(f, .30 + .16 * g.X + .03 * g.noise(.09, 5) - g.Y)   # doğu terası: çene ve sakal kopuk
    return g, rough(g, f, 31)
def kommagene():
    g = G((-1.1, -.62, -1.), (1.1, 1.78, 1.1), .021); f = face(g, 1.0, 1); f = su(f, g.ell((0, 1.05, -.05), (.80, .62, .80)), .05); R = np.random.default_rng(5); c = []
    for a in np.linspace(-2.5, 2.5, 25):
        for k in range(3): r = .84 - .05 * k; q = .085 + .035 * R.random(); c.append(g.ell((r * np.sin(a + .06 * k), 1.12 + .15 * k + .04 * R.random(), r * np.cos(a + .06 * k)), (q, q, q)))
    f = su(f, many(g, c, .02), .02)
    for a in np.linspace(-1.25, 1.25, 17): f = su(f, g.cap((.66 * np.sin(a), .97, .67 * np.cos(a)), (.74 * np.sin(a * 1.1), 1.08, .74 * np.cos(a * 1.1)), .05), .015)
    for q in (-1, 1): f = su(f, su(g.cap((q * .66, .95, .10), (q * .64, -.5, .08), .15, .17), su(g.cap((q * .60, .95, -.2), (q * .58, -.5, -.18), .2), g.cap((q * .52, .1, .22), (q * .47, -.5, .20), .12), .03), .025), .03)
    f = f + .012 * np.sin(g.X * 55 + 4 * np.sin(g.Y * 6)) * (np.abs(g.X) > .54) * (g.Y < .95); f = np.maximum(f, -.58 - g.Y); return g, rough(g, f, 41, .015)
def kartal_bas():
    g = G((-.85, -.02, -.95), (.85, 1.98, 1.35), .021); f = g.rev([(0, .60), (.5, .58), (1.2, .60)], 0, 0, 1.05); f = su(f, g.ell((0, 1.32, .06), (.60, .56, .74)), .12); f = np.maximum(f, g.Y - 1.80)
    b = su(g.ell((0, 1.28, .70), (.25, .36, .45)), g.cap((0, 1.30, 1.0), (0, .80, 1.02), .17, .05), .10); f = su(f, b, .06); f = ss(f, g.cap((-.4, 1.02, .75), (.4, 1.02, .75), .022), .015)
    for q in (-1, 1): f = su(f, g.cap((q * .20, 1.58, .80), (q * .55, 1.50, .15), .085, .06), .05); f = ss(f, g.ell((q * .46, 1.36, .47), (.10, .10, .12)), .03); f = su(f, g.ell((q * .42, 1.36, .44), (.075, .075, .075)), .01)
    f = f + .012 * np.sin(g.Y * 34 + 2 * np.sin(np.arctan2(g.X, g.Z) * 7)) * (g.Y < 1.0) * (g.Z < .55); return g, rough(g, f, 51, .014)
def aslan():
    g = G((-.95, -.02, -1.75), (.95, 2.72, 1.3), .028); f = g.ell((0, 1.05, -.55), (.62, .85, .95)); f = su(f, g.ell((0, 1.45, .20), (.56, .85, .52)), .2)
    for q in (-1, 1): f = su(f, g.cap((q * .34, 1.25, .45), (q * .34, .2, .62), .22, .18), .08); f = su(f, g.ell((q * .34, .13, .80), (.21, .14, .32)), .05); f = su(f, g.ell((q * .58, .55, -.70), (.26, .55, .62)), .08); f = su(f, g.ell((q * .60, .13, -.05), (.2, .14, .48)), .05)
    m = g.ell((0, 1.98, .25), (.66, .68, .52)) + .045 * np.sin(np.arctan2(g.X, g.Y - 1.95) * 17 + 3 * np.sin(g.Z * 9)) * np.clip((np.hypot(g.X, g.Y - 1.95) - .25) * 4, 0, 1); f = su(f, m, .06)
    h = su(g.ell((0, 2.02, .58), (.38, .42, .36)), g.ell((0, 1.85, .90), (.27, .23, .30)), .08); f = su(f, h, .04); f = ss(f, g.cap((-.2, 1.76, 1.14), (.2, 1.76, 1.14), .035), .02); f = su(f, g.ell((0, 1.97, 1.15), (.12, .07, .08)), .02)
    for q in (-1, 1): f = ss(f, g.ell((q * .17, 2.10, .92), (.085, .06, .08)), .03); f = su(f, g.ell((q * .165, 2.10, .86), (.055, .045, .05)), .01); f = su(f, g.cap((q * .07, 2.2, .90), (q * .28, 2.18, .82), .04), .03); f = su(f, g.ell((q * .40, 2.44, .45), (.13, .14, .09)), .03)
    f = su(f, g.box((0, .06, -.3), (.85, .06, 1.25)), .03); return g, rough(g, f, 61, .016)
def govde(kind):   # tahtta oturan gövde; bloklar yatay sıralar hâlinde (Humann & Puchstein 1890 ve UNESCO alan yönetim planındaki cepheler)
    top = dict(antiochos=5.65, kommagene=3.75, zeus=5.35, apollon=4.75, herakles=5.7)[kind]; g = G((-1.75, -.03, -1.8), (1.75, top + .5, 1.85), .044); C = [.92, 1.9, 2.6, 3.7, 4.72]
    f = g.box((0, .46, -.05), (1.56, .46, 1.68), .05); f = ss(f, g.box((0, .5, 1.75), (.95, .24, .16), .02), .02)
    for q in (-1, 1): f = su(f, g.box((q * 1.33, 1.75, -.35), (.24, .86, 1.30), .05), .02)
    f = su(f, g.box((0, 2.2, -1.32), (1.52, 1.45 if top > 4 else 1.3, .34), .06), .02)
    leg = g.box((0, 1.8, -.1), (1.0, .92, .95), .2)
    for q in (-1, 1): leg = su(leg, g.cap((q * .52, 2.5, .72), (q * .50, 1.0, .92), .50, .42), .10); leg = su(leg, g.cap((q * .52, 2.62, -.5), (q * .55, 2.55, .78), .55, .52), .12); leg = su(leg, g.ell((q * .47, 1.02, 1.38), (.23, .16, .40)), .04)
    leg += .035 * np.sin(np.arctan2(g.X, g.Z + .4) * 26 + 1.6 * np.sin(g.Y * 2.2)) * np.clip((2.35 - g.Y) * 2, 0, 1) * np.clip((g.Z - .2) * 3, 0, 1); f = su(f, leg, .04)
    if top > 3.0:
        t = g.box((0, 3.6, -.55), (1.04, 1.1, .62), .35); t = su(t, g.cap((-.72, 4.85, -.55), (.72, 4.85, -.55), .60), .15); t = su(t, g.ell((0, 5.35, -.5), (.62, .34, .52)), .12)
        for q in (-1, 1): t = su(t, su(g.cap((q * 1.08, 4.6, -.5), (q * 1.12, 3.35, -.25), .33, .29), su(g.cap((q * 1.12, 3.35, -.25), (q * .74, 3.16, .82), .28, .2), g.ell((q * .68, 3.17, .98), (.22, .18, .25)), .04), .08), .06)
        for k in range(5): z = .16; a = k * .19; t = su(t, su(g.cap((-.98 + a * .4, 5.1 - a, .03), (-.12, 4.2 - a, .07), .085, .07), g.cap((-.12, 4.2 - a, .07), (.98 - a * .3, 5.0 - a, .03), .07, .085), .03), .025)
        f = su(f, t, .05)
    if kind == 'kommagene':
        R = np.random.default_rng(3); f = su(f, many(g, [g.ell((-.45 + .85 * R.random(), 3.2 + .22 * R.random(), .25 + .65 * R.random()), (.16, .15, .16)) for _ in range(20)], .03), .03); f = su(f, many(g, [g.ell((.92 + .1 * np.sin(i), 3.3 + .1 * i, .75), (.14, .12, .14)) for i in range(4)], .03), .03)
    if kind == 'herakles':
        c = g.cap((1.28, 2.9, .25), (1.30, 6.0, .0), .20, .27); c = su(c, many(g, [g.ell((1.29 + .25 * np.sin(i * 2.4), 3.7 + i * .2, .12 + .25 * np.cos(i * 2.4)), (.10, .11, .10)) for i in range(12)], .02), .03)
    f = np.maximum(f, g.Y - top + .10 * g.noise(.35, 9) * (1 if kind in ('apollon', 'kommagene') else .3))
    if kind == 'herakles': f = su(f, c, .03)
    J = [(-.8, .75), (-.55, .62), (.1,), (-.62, .5), (.42,), ()]; gr = np.zeros_like(f)
    for i, y in enumerate(C): gr = np.maximum(gr, np.exp(-((g.Y - y - .02 * g.X * (i % 2)) / .042) ** 2))
    for i, xs in enumerate(J):
        lo, hi = ([0] + C)[i], (C + [9])[i]
        for x in xs: gr = np.maximum(gr, np.exp(-((g.X - x) / .042) ** 2) * (g.Y > lo) * (g.Y < hi))
    f = f + .055 * gr; e = g.noise(.4, len(kind)); f = f + .10 * np.clip(e - 1.4, 0, 1); return g, rough(g, f, 71 + len(kind), .02)
def kartal():   # doğu sırasının sağ ucundaki kartal: kaide ve gövdenin alt yarısı
    g = G((-1.35, -.03, -1.3), (1.35, 3.4, 1.35), .04); f = g.box((0, .45, 0), (1.2, .45, 1.1), .05)
    for q in (-1, 1):
        f = su(f, g.cap((q * .42, .95, .35), (q * .42, 1.9, .1), .26, .36), .06)
        for k in (-1, 0, 1): f = su(f, g.cap((q * .42, 1.02, .5), (q * .42 + k * .2, .95, .98), .12, .07), .03)
    b = g.rev([(1.5, .75), (2.3, .98), (3.3, 1.12)], 0, -.15, .8) + .018 * np.sin(g.Y * 21 + 2.4 * np.abs(np.sin(np.arctan2(g.X, g.Z) * 9))); f = su(f, b, .06); f = np.maximum(f, g.Y - 3.15 + .07 * g.noise(.3, 4))
    return g, rough(g, f + .07 * np.maximum(np.exp(-((g.Y - .9) / .04) ** 2), np.exp(-((g.Y - 2.3) / .04) ** 2)), 81, .02)
def reduce(v, t, n):
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('a'); me.from_pydata(v.tolist(), [], t.tolist()); ob = bpy.data.objects.new('a', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(t)); m.use_collapse_triangulate = True; d = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    V = np.empty(len(d.vertices) * 3, np.float32); d.vertices.foreach_get('co', V); d.calc_loop_triangles(); T = np.empty(len(d.loop_triangles) * 3, np.int32); d.loop_triangles.foreach_get('vertices', T); return V.reshape(-1, 3), T.reshape(-1, 3)
def vnorm(v, t): c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); n = np.zeros_like(v); [np.add.at(n, t[:, k], c) for k in range(3)]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
def shade(hv, hn, V, N, r):   # yakın çevre çukurluğu → köşe gölgesi
    T = cKDTree(hv); o = np.zeros(len(V))
    for q, w in ((r, .5), (r * 2.4, .5)):
        ix = T.query_ball_point(V, q); o += w * np.array([((hv[i].mean(0) - V[k]) @ N[k]) / q if len(i) else 0 for k, i in enumerate(ix)])
    return np.clip(1 - np.maximum(o + .06, 0) * 2.6, .25, 1)
def scan():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=GLB); vs, ts, k = [], [], 0
    for ob in [o for o in bpy.data.objects if o.type == 'MESH']:
        d = ob.data; a = np.empty(len(d.vertices) * 3, np.float32); d.vertices.foreach_get('co', a); a = a.reshape(-1, 3); M = np.array(ob.matrix_world); a = a @ M[:3, :3].T + M[:3, 3]; d.calc_loop_triangles(); t = np.empty(len(d.loop_triangles) * 3, np.int32); d.loop_triangles.foreach_get('vertices', t); vs.append(a); ts.append(t.reshape(-1, 3) + k); k += len(a)
    v, t = np.concatenate(vs), np.concatenate(ts); u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); t = inv.reshape(-1)[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; return np.dstack([u[:, 0], u[:, 2], -u[:, 1]])[0].astype(np.float32), t
TASK = {'antiochos': (antiochos, 11000), 'kommagene': (kommagene, 13000), 'zeus-d': (lambda: zeus(False), 9000), 'zeus-b': (zeus, 11000), 'apollon': (apollon, 11000), 'kartal-bas': (kartal_bas, 6000), 'aslan': (aslan, 9000), 'kartal': (kartal, 7000), **{f'govde-{k}': ((lambda k=k: govde(k)), 11000) for k in ('antiochos', 'kommagene', 'zeus', 'apollon', 'herakles')}, 'herakles': (None, 14000)}
if __name__ == '__main__':
    head, blob = {}, b''
    for name, (fn, n) in TASK.items():
        if ONLY and name not in ONLY: continue
        if fn is None:
            hv, ht = scan(); lo, hi = hv.min(0), hv.max(0); print('tarama', lo, hi, len(ht)); s = 2.55 / (hi[1] - lo[1]); hv = (hv - np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2])) * s; hn = vnorm(hv, ht); V, T = reduce(hv, ht, n); N = hn[cKDTree(hv).query(V)[1]]; r = .06
        else:
            g, f = fn(); f = np.pad(f, 1, constant_values=1.); v, t, _, _ = marching_cubes(f, 0); gr = np.stack(np.gradient(gaussian_filter(f, .6)), -1); hv = ((v - 1) * g.d + g.lo).astype(np.float32); hn = np.stack([map_coordinates(gr[..., k], v.T, order=1) for k in range(3)], -1); hn /= np.linalg.norm(hn, axis=1, keepdims=True) + 1e-9
            t = t[:, ::-1] if (np.cross(hv[t[:, 1]] - hv[t[:, 0]], hv[t[:, 2]] - hv[t[:, 0]]) * hn[t[:, 0]]).sum() < 0 else t; V, T = reduce(hv, t, n); w = ((V - g.lo) / g.d + 1).T; N = np.stack([map_coordinates(gr[..., k], w, order=1) for k in range(3)], -1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; r = .07 if g.d < .03 else .13
        ao = shade(hv, hn, V, N, r); lo, hi = V.min(0), V.max(0); s = float((hi - lo).max()) / 65534; m = (lo + hi) / 2; b = np.zeros(len(V), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('a', 'u1')]); b['p'] = np.round((V - m) / s); b['n'] = np.round(N * 127); b['a'] = np.round(ao * 255)
        head[name] = {'v': len(V), 'i': len(T) * 3, 'o': len(blob), 's': s, 'm': [round(float(q), 4) for q in m]}; blob += b.tobytes() + T.astype('<u2').tobytes(); blob += b'\0' * (-len(blob) % 4); print(name, len(V), len(T), np.round(lo, 2), np.round(hi, 2), flush=True)
    open(f'{OUT}/heykel.bin', 'wb').write(blob); json.dump(head, open(f'{OUT}/heykel.json', 'w'), separators=(',', ':')); print('bayt', len(blob))
