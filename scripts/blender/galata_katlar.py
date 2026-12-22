#!/usr/bin/env python3
"""Galata Kulesi katlarını (-1 … 7) floors.ts planından modeller, ışığını Cycles ile hesaplar.
Çıktı (kat başına): kat-N.glb (UV0 = doku, UV1 = ışık haritası) + kat-N-ham.npy (gün ışığı + spotlar + seken ışık) + kat-N-yans.npy (yansıma için
odanın 360° görüntüsü); ikisini scripts/galata_kat_isik.py WebP'ye çevirir.
Çalıştırma:
  npx vite-node scripts/blender/dump-galata-katlar.ts > plan.json
  python scripts/blender/galata_katlar.py plan.json CIKTI_KLASORU [kat,kat…] [boyut=2048] [örnek=96]      (pip install bpy pillow numpy)
Koordinatlar three.js'teki gibi yazılır (x doğu, y yukarı, z güney); dışa aktarırken Blender'a çevrilir. Ölçüler fotoğraflardan kestirildi."""
import bpy, json, math, sys, os, random
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from galata_yapi import Builder, V, arc, col, material, mesh, rx, ry, rz, tr, wall

plan = json.load(open(sys.argv[1])); OUT = sys.argv[2]
ONLY = [int(k) for k in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
SIZE = int(sys.argv[4]) if len(sys.argv) > 4 else 2048
SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 96
R, CORE, STAIR, WR = plan['R'], plan['CORE'], plan['STAIR'], plan['WALL_ITEM_R']; SLAB, SP = plan['SLAB'], plan['SPIRAL']
SCALE = 2.5            # ışık haritası kodlaması: piksel 1,0 = SCALE × yayılı parlaklık (FloorScene LIGHT_SCALE ile aynı)
pi, sin, cos = math.pi, math.sin, math.cos


def _clip(P, a, n):
    """Dışbükey çokgeni (x, z) yarım düzlemle keser: (p - a)·n ≥ 0 kalır"""
    O = []
    for p, q in zip(P, list(P[1:]) + [P[0]]):
        dp, dq = (p - a) @ n, (q - a) @ n
        if dp >= -1e-9: O.append(p)
        if (dp > 1e-9 and dq < -1e-9) or (dp < -1e-9 and dq > 1e-9): O.append(p + (q - p) * dp / (dp - dq))
    return O


class Floor:
    def __init__(s, f):
        s.f, s.H, s.B, s.G, s.L, s.lights, s.rnd = f, f['h'], Builder(), Builder(), Builder(), [], random.Random(f['n'] + 40)
        s.wm = 'siva' if f['plaster'] else 'tas'
    # ---- ışıklar (Blender'da): tür, konum, hedef, enerji, renk, ek
    def spot(s, p, t, e=60, ang=62, c=(1, .87, .72)): s.lights.append(('SPOT', p, t, e, c, ang))
    def area(s, p, t, e, w, h, c): s.lights.append(('AREA', p, t, e, c, (w, h)))
    def point(s, p, e, c=(1, .85, .68), r=.05): s.lights.append(('POINT', p, None, e, c, r))

    def shell(s):
        B, f, H = s.B, s.f, s.H; K = 14
        # duvar: ince sütunlar; niş ağızlarında sütun kemerden başlar
        th = []; niche = [(n, n['a'] % (2 * pi)) for n in f['niches']]
        cuts = []
        for n, a in niche:
            hw = n['w'] / 2; sp = n['top'] - hw
            cuts.append([(a + math.asin(x / R), y) for x, y in arc(0, 0, sp, hw, K)] + [n])
        def fill(a0, a1):
            k = max(1, int((a1 - a0) / .05))
            for i in range(k):
                t0, t1 = a0 + (a1 - a0) * i / k, a0 + (a1 - a0) * (i + 1) / k; wallq(t0, 0, t1, 0)
        def wallq(t0, b0, t1, b1, top0=H, top1=H):
            s.B.face(s.wm, [(R * cos(t0), b0, R * sin(t0)), (R * cos(t1), b1, R * sin(t1)), (R * cos(t1), top1, R * sin(t1)), (R * cos(t0), top0, R * sin(t0))], [(R * t0, b0), (R * t1, b1), (R * t1, top1), (R * t0, top0)], toward=V(0, H / 2, 0), smooth=True)
        cuts.sort(key=lambda c: c[0][0]); prev = cuts[-1][-2][0] - 2 * pi if cuts else 0
        for c in cuts:
            fill(prev, c[0][0])
            for (t0, y0), (t1, y1) in zip(c[:-1], c[1:-1]): wallq(t0, y0, t1, y1)
            n = c[-1]
            if n['y0'] > 0: k = [q[0] for q in c[:-1]]; [wallq(t0, 0, t1, 0, n['y0'], n['y0']) for t0, t1 in zip(k, k[1:])]
            prev = c[-2][0]
        if not cuts: fill(0, 2 * pi)
        # zemin ve tavan: merdiven boşlukları açık
        n = f['n']; s.disc(f['zemin'], 0, 9, 'dik' if 0 <= n <= 7 else None); s.disc('tavan', H, -9, 'dik' if n <= 6 else 'yuvarlak'); s.rim(n)
        # duvar dibi: taş katlarda çakıl şeridi, sıvalıda ahşap süpürgelik (niş ağızları ve asansör hariç)
        def clear(t): return all(abs(math.atan2(sin(t - a), cos(t - a))) > math.asin(n['w'] / 2 / R) or n['y0'] > 0 for n, a in niche)
        for i in range(180):
            t0, t1 = i / 180 * 2 * pi, (i + 1) / 180 * 2 * pi
            if not clear(t0) or not clear(t1): continue
            p = lambda t, r, y: (r * cos(t), y, r * sin(t))
            if s.wm == 'tas': B.face('cakil', [p(t0, R - .2, .012), p(t1, R - .2, .012), p(t1, R, .03), p(t0, R, .03)], toward=V(0, 99, 0))
            else: B.face('ahsap', [p(t0, R - .02, 0), p(t1, R - .02, 0), p(t1, R - .02, .16), p(t0, R - .02, .16)], [(t0 * R, 0), (t1 * R, 0), (t1 * R, .16), (t0 * R, .16)], toward=V(0, .08, 0)); B.face('ahsap', [p(t0, R - .02, .16), p(t1, R - .02, .16), p(t1, R, .16), p(t0, R, .16)], toward=V(0, 99, 0))
        for n, _ in niche: s.niche(n)
        for b in f['slabs']: s.slab(b)

    def holeq(s):
        """Düz merdivenin boşluğu (x, z): baş tarafı, son, oda yanı, duvar yanı"""
        M = wall(STAIR['a'], STAIR['r']); L, w = STAIR['len'], STAIR['w'] / 2 + .06; x0, x1 = -L / 2 - .04, L / 2 - STAIR['hole']
        return [(M @ V(x, 0, z, 1))[[0, 2]] for x, z in ((x1, -w), (x1, w), (x0, w), (x0, -w))]
    def disc(s, mat, y, up, hole):
        """Oda dairesi; hole: dikdörtgen ya da yuvarlak merdiven boşluğu"""
        N = 96; ring = [V(R * cos(i / N * 2 * pi), R * sin(i / N * 2 * pi)) for i in range(N)]; F = lambda P: s.B.face(mat, [(p[0], y, p[1]) for p in P], toward=V(0, y + up, 0) if False else V(P[0][0], y + up, P[0][1]))
        if hole is None:
            for a, b in zip(ring, ring[1:] + ring[:1]): F([V(0, 0), a, b])
        elif hole == 'dik':
            Q = s.holeq(); cut = lambda P, a, n: _clip(P, a, n); u = Q[1] - Q[0]; u /= np.linalg.norm(u); v = Q[2] - Q[1]; v /= np.linalg.norm(v)
            inU = lambda P: cut(cut(P, Q[0], u), Q[1], -u)
            for P in (cut(ring, Q[0], -u), cut(ring, Q[1], u), cut(inU(ring), Q[0], -v), cut(inU(ring), Q[2], v)):
                if len(P) > 2: F(P)
        else:
            c = V(SP['x'], SP['z']); K = 48
            def out(t):
                d = V(cos(t), sin(t)); b = c @ d; return c + d * (-b + math.sqrt(b * b - c @ c + R * R))
            for k in range(K):
                t0, t1 = k / K * 2 * pi, (k + 1) / K * 2 * pi; F([c + SP['hole'] * V(cos(t0), sin(t0)), c + SP['hole'] * V(cos(t1), sin(t1)), out(t1), out(t0)])
    def rim(s, n):
        """Tavandaki boşluğun kenarı: döşeme kalınlığı ve ince beyaz çerçeve"""
        B, H = s.B, s.H
        if n <= 6:
            Q = s.holeq(); c = sum(Q) / 4; C = V(c[0], H + SLAB / 2, c[1])
            for a, b in zip(Q, Q[1:] + Q[:1]): B.face('siva', [(a[0], H, a[1]), (b[0], H, b[1]), (b[0], H + SLAB, b[1]), (a[0], H + SLAB, a[1])], toward=C)
            for a, b in zip(Q, Q[1:] + Q[:1]):
                d = (b - a) / np.linalg.norm(b - a); o = V(d[1], -d[0]); o = o if o @ (a - c) > 0 else -o; m = (a + b) / 2 + o * .03; B.box('beyaz', (m[0], H - .012, m[1]), (np.linalg.norm(b - a) + .12, .03, .06), (0, -math.atan2(d[1], d[0]), 0))
        else: r = SP['hole']; B.lathe('siva', [(r, H), (r, H + SLAB)], (SP['x'], 0, SP['z']), 48, inward=True); B.lathe('beyaz', [(r, H - .02), (r + .07, H - .02), (r + .07, H)], (SP['x'], 0, SP['z']), 48)

    def niche(s, n):
        """Yerel eksen: x teğet, +z odaya; ağız z=0 civarı (duvar silindiri), dış uç z=-depth"""
        B, K = s.B, 14; a, w, D, top, y0 = n['a'], n['w'], n['depth'], n['top'], n['y0']; hw = w / 2; sp = top - hw
        stone = s.wm == 'tas'; brick = 'tugla' if stone else 'siva'; ew = min(1.32, w * .8) if stone else w * .92; eh = ew / 2; etop = top - (.32 if stone else .05); esp = etop - eh
        if n['uc'] == 'kapi': eh, etop = 1.07, 3.37; ew = 2 * eh; esp = etop - eh        # dış uç, kule modelinin kapı açıklığıyla aynı
        B.push(wall(a, R)); zf = lambda x: R - math.sqrt(R * R - x * x) if abs(x) < R else 0     # silindir yüzeyi (kirişe göre)
        m = [(-hw, y0)] + arc(0, 0, sp, hw, K) + [(hw, y0)]; e = [(-eh, y0)] + arc(0, 0, esp, eh, K) + [(eh, y0)]
        P0 = [(x, y, zf(x)) for x, y in m]; P1 = [(x, y, -D) for x, y in e]; mid = V(0, 1.2, -D / 2)
        arcl = 0
        for i in range(len(m) - 1):
            seg = math.dist(m[i], m[i + 1]); jamb = i in (0, len(m) - 2); M = s.wm if jamb else brick
            uv = [(0, m[i][1]), (0, m[i + 1][1]), (D, e[i + 1][1]), (D, e[i][1])] if jamb else [(0, arcl), (0, arcl + seg), (D, arcl + seg), (D, arcl)]
            B.face(M, [P0[i], P0[i + 1], P1[i + 1], P1[i]], uv, toward=mid, smooth=not jamb); arcl += 0 if jamb else seg
        fl = 'mermer' if y0 > 0 or n['uc'] == 'kapi' else ('kirmizi' if n['uc'] == 'duvarresmi' else s.f['zemin'])
        g = .16 if stone and y0 == 0 and n['uc'] != 'kapi' else 0
        B.face(fl, [(-hw, y0 + .001, zf(hw)), (hw, y0 + .001, zf(hw)), (eh, y0 + .001, -D), (-eh, y0 + .001, -D)], toward=V(0, 99, 0))
        if g:
            for q in (-1, 1): B.face('cakil', [(q * hw, .03, zf(hw)), (q * (hw - g), .012, zf(hw)), (q * (eh - g), .012, -D), (q * eh, .03, -D)], toward=V(0, 99, 0))
        if stone:                                              # duvar yüzünde ışınsal tuğla kemer
            t = .3; al = 0
            for i in range(K):
                p, q = (i / K) * pi, ((i + 1) / K) * pi; P = []
                for r_, an in ((hw, p), (hw + t, p), (hw + t, q), (hw, q)): x = -r_ * cos(an); P.append((x, sp + r_ * sin(an), zf(x) + .014))
                L = hw * pi / K; B.face('tugla', P, [(0, al), (t, al), (t, al + L), (0, al + L)], toward=V(0, 1.4, 50)); al += L
            for q in (-1, 1): B.face('tugla', [(q * hw, sp - .34, zf(hw) + .014), (q * (hw + .26), sp - .34, zf(hw + .26) + .014), (q * (hw + .3), sp, zf(hw + .3) + .014), (q * hw, sp, zf(hw) + .014)], [(0, 0), (.26, 0), (.3, .34), (0, .34)], toward=V(0, 1.4, 50))
        # dış uç
        z = -D; uc = n['uc']; fw = lambda M, P, U=None: B.face(M, [(x, y, z) for x, y in P], U or P, toward=V(0, 1.2, 9)); aw = lambda W, SP, k=K: arc(0, 0, SP, W, k)
        if uc in ('kemer', 'kapi'):
            ow, sill, osp = (eh - .1, y0 + (.62 if y0 == 0 else .08), esp - .06) if uc == 'kemer' else (eh, 0, esp)
            if uc == 'kemer':
                M = 'siva'; fw(M, [(-eh, y0), (eh, y0), (eh, sill), (-eh, sill)])
                for q in (-1, 1): fw(M, [(q * eh, sill), (q * ow, sill), (q * ow, osp), (q * eh, osp)]); fw(M, [(q * eh, osp), (q * ow, osp), (q * ow, esp), (q * eh, esp)]) if False else None
                o, i_ = aw(eh, esp), aw(ow, osp)
                fw(M, [(-eh, osp), (-ow, osp), i_[1], o[1], (-eh, esp)]); fw(M, [(eh, osp), (ow, osp), i_[-2], o[-2], (eh, esp)])
                for k in range(1, K - 1): fw(M, [o[k], o[k + 1], i_[k + 1], i_[k]])
                s.window(ow, sill, osp, z, fan=not stone)
                s.G.push(wall(a, R)); s.G.face('cam', [(x, y, z - .02) for x, y in [(-ow, sill)] + i_ + [(ow, sill)]], toward=V(0, 1, 9)); s.G.pop()
                s.L_area(a, D, (sill + osp + ow) / 2, 2 * ow, osp + ow - sill)
            else:                                              # açık kapı: kanatlar içe açık, dışarıda gerçek meydan (aynı sahne)
                for q in (-1, 1):
                    B.push(tr(q * (ow - .02), 0, z + .03) @ ry(q * 1.5)); B.box('koyuahsap', (-q * ow / 2, osp / 2 + .15, 0), (ow, osp + .3, .07))
                    for yy in (.4, 1.0, 1.6): B.box('demir', (-q * ow / 2, yy, 0), (ow * .92, .05, .085))
                    B.pop()
                s.L_area(a, D, 1.3, 2 * ow, 2.4, .6)
        else:
            poly = [(-eh, y0)] + aw(eh, esp) + [(eh, y0)]
            if uc == 'duvarresmi': fw('img:liman', poly, [((x / eh + 1) / 2, y / etop) for x, y in poly]); s.spotl(a, (0, top - .3, -.5), (0, 1.0, -D), 26, 80)
            elif uc == 'kor':
                fw(s.wm, poly); s.pointl(a, (0, .12, -.35), 2.2); s.pointl(a, (0, top - .35, -.5), 2.2)
                if s.f['n'] in (-1, 1):
                    for yy in (.45, .95, 1.4): B.box('ahsap', (0, yy, -D + .2), (ew - .04, .04, .36)); s.goods(yy + .02, -D + .2, ew - .3, 5)
            else:                                              # yuvarlak pencere: ışınsal tuğla çerçeve
                r0, r1, yc, k2 = .21, .5, 1.3, 28
                c0 = [(r0 * cos(i / k2 * 2 * pi), yc + r0 * sin(i / k2 * 2 * pi)) for i in range(k2)]; c1 = [(r1 * cos(i / k2 * 2 * pi), yc + r1 * sin(i / k2 * 2 * pi)) for i in range(k2)]
                for i in range(k2): j = (i + 1) % k2; L = r1 * 2 * pi / k2; fw('tugla', [c0[i], c1[i], c1[j], c0[j]], [(0, i * L), (.28, i * L), (.28, (i + 1) * L), (0, (i + 1) * L)])
                # çemberin çevresi: köşeli dış sınırla halkayı birleştir
                def bound(t):
                    dx, dy = cos(t), sin(t); best = 9
                    for k in range(1, 400):
                        d = k * .01; x, y = d * dx, yc + d * dy
                        if abs(x) > eh or y < y0 or (y > esp and math.hypot(x, y - esp) > eh): best = d; break
                    return (best * dx, yc + best * dy)
                bo = [bound(i / k2 * 2 * pi) for i in range(k2)]
                for i in range(k2): j = (i + 1) % k2; fw(s.wm, [c1[i], bo[i], bo[j], c1[j]])
                B.tube('siyah', [(x, y, z + .01) for x, y in c0], .025, closed=True)
                s.G.push(wall(a, R)); s.G.face('cam', [(x, y, z - .02) for x, y in c0], toward=V(0, 1, 9)); s.G.pop()
                s.L_area(a, D, yc, .4, .4, 1.4); s.pointl(a, (0, .12, -.5), 2.6)
        if stone and uc == 'kemer':
            for q in (-1, 1): B.box('siyah', (q * (ew / 2 - .2), .06, -D + .25), (.09, .08, .12)); s.pointl(a, (q * (ew / 2 - .22), .18, -D + .4), .9)
        B.pop()
    def window(s, ow, sill, osp, z, fan):
        B, fr = s.B, 'cerceve'; t = .055; A = arc(0, 0, osp, ow - t / 2, 14)
        for q in (-1, 1): B.box(fr, (q * (ow - t / 2), (sill + osp) / 2, z + .03), (t, osp - sill, .09))
        B.box(fr, (0, sill + t / 2, z + .03), (2 * ow, t, .09)); B.tube(fr, [(x, y, z + .03) for x, y in A], .034, 6)
        if fan:                                                # 7. kat: yelpaze camlı, ortadan kayıtlı
            B.box(fr, (0, osp, z + .03), (2 * ow, .05, .07)); B.box(fr, (0, (sill + osp) / 2, z + .03), (.05, osp - sill, .07))
            for k in range(1, 4): B.tube(fr, [(0, osp, z + .03), (-(ow - .03) * cos(k / 4 * pi), osp + (ow - .03) * sin(k / 4 * pi), z + .03)], .014, 5)
    # yerel (niş) koordinattan ışık
    def loc(s, a, p): return (wall(a, R) @ V(*p, 1))[:3]
    def L_area(s, a, D, y, w, h, k=1.0): s.area(s.loc(a, (0, y, -D + .06)), s.loc(a, (0, y - .35, 3)), 24 * w * h * k, w, h, (.86, .94, 1))
    def pointl(s, a, p, e): s.point(s.loc(a, p), e)
    def spotl(s, a, p, t, e, ang): s.spot(s.loc(a, p), s.loc(a, t), e, ang)

    def slab(s, b):
        B = s.B; B.push(wall(b['a'], R)); d, w, H = b['d'], b['w'], s.H
        B.box('siva', (0, H / 2, d / 2 - .1), (w, H, d + .2), skip='ktb'); B.pop()

    def core(s, H=None):
        """Asansör kütlesi: gravür kaplı iki köşeli yüz, altın kapılar"""
        B, H = s.B, H or s.H; hw, zs, zm = CORE['half'], -(R - CORE['side']), -(R - CORE['mid']); mh = min(2.7, H - .5)
        ret = -math.sqrt(R * R - hw * hw) - .15; L = math.hypot(hw, zm - zs); tot = 2 * L + 2 * (zs - ret) * 0 ; ref = V(0, 1.4, 60)
        for q in (-1, 1):
            a, b = (q * hw, zs), (0, zm)
            u = lambda x: (x / hw + 1) / 2
            B.face('img:gravur', [(a[0], 0, a[1]), (b[0], 0, b[1]), (b[0], mh, b[1]), (a[0], mh, a[1])], [(u(a[0]), 0), (.5, 0), (.5, 1), (u(a[0]), 1)], toward=ref)
            B.face('siva', [(a[0], mh, a[1]), (b[0], mh, b[1]), (b[0], H, b[1]), (a[0], H, a[1])], toward=ref)
            B.face('siva', [(a[0], 0, a[1]), (a[0], 0, ret), (a[0], H, ret), (a[0], H, a[1])], toward=V(q * 60, 1.4, a[1]))
            ang = math.atan2(-(zm - zs) * q, hw)            # yüzün dönüşü
            B.push(tr(q * hw * .5, 0, (zs + zm) / 2) @ ry(-ang if False else math.atan2(q * (zm - zs), hw)))
            B.box('celik', (0, 1.13, .01), (1.16, 2.26, .05)); B.box('altin', (-.258, 1.1, .035), (.508, 2.16, .02)); B.box('altin', (.258, 1.1, .035), (.508, 2.16, .02)); B.box('celik', (0, 1.1, .04), (.006, 2.16, .014)); B.box('krom', (0, .01, .12), (1.16, .02, .2))
            B.box('krom', (-q * .72, 1.15, .02), (.09, .24, .02)); B.box('siyah', (0, 2.42, .02), (.3, .1, .03)); s.L.push(B.T[-1]); s.L.quad('isik', (0, 2.42, .037), .12, .05); s.L.pop()
            B.pop()
        s.spot((0, H - .2, zm + 2.0), (-1.1, 1.4, zs), 55, 80); s.spot((0, H - .2, zm + 2.0), (1.1, 1.4, zs), 55, 80)

    def totem(s, a, r):
        M = wall(a, r) @ rx(-.09); s.L.push(M); s.L.quad('img:kattotemi', (0, 1.0, .02), .66, 1.95); s.L.quad('img:kattotemi', (0, 1.0, -.02), .66, 1.95, (0, pi, 0)); s.L.pop(); s.B.push(M); [s.B.box('krom', (q * .335, 1.0, 0), (.012, 1.95, .044)) for q in (-1, 1)]; s.B.box('krom', (0, 1.979, 0), (.682, .012, .044)); s.B.pop()
        s.B.push(wall(a, r)); s.B.box('krom', (0, .02, -.1), (.66, .03, .36)); s.B.pop()

    def stair(s):
        """Yürünerek çıkılan düz merdiven: basamaklar üst katın zeminine kadar, korkuluk boşluktan geçer"""
        B, T = s.B, s.H + SLAB; B.push(wall(STAIR['a'], STAIR['r'])); L, w = STAIR['len'], STAIR['w']; n = 15; run, rise = L / n, T / n; sl = math.atan2(T, L); X = lambda q: L / 2 - q
        for k in range(n): B.box('celik', (X((k + .5) * run), (k + 1) * rise - .02, 0), (run + .05, .04, w - .04)); B.box('krom', (X(k * run - .015), (k + 1) * rise + .001, 0), (.03, .006, w - .08))
        for q in (-1, 1):
            B.box('celik', (0, T / 2 - .06, q * w / 2), (math.hypot(T, L), .26, .025), (0, 0, -sl)); y = lambda d: d * T / L; d0 = STAIR['stepIn'] + .02; d1 = L - .16
            B.tube('celik', [(X(d0), y(d0) + .02, q * w / 2), (X(d0), y(d0) + .92, q * w / 2), (X(d1), y(d1) + .92, q * w / 2), (X(d1), y(d1) + .02, q * w / 2)], .018)
            for i in range(1, 15): d = d0 + (d1 - d0) * i / 15; B.box('celik', (X(d), y(d) + .47, q * w / 2), (.013, .9, .013))
        B.pop()
    def guard(s):
        """Alt kattan gelen merdivenin zemindeki boşluğu: üç yanı korkuluk, son basamak tarafı açık"""
        B = s.B; B.push(wall(STAIR['a'], STAIR['r'])); L, w = STAIR['len'], STAIR['w'] / 2 + .1; x0, x1 = -L / 2 + STAIR['stepIn'], L / 2 - STAIR['hole'] + .05
        for a, b, m in (((x0, w), (x1, w), 14), ((x1, w), (x1, -w), 7), ((x1, -w), (x0, -w), 14)):
            B.tube('celik', [(a[0], .98, a[1]), (b[0], .98, b[1])], .02); [B.box('celik', (a[0] + (b[0] - a[0]) * i / m, .49, a[1] + (b[1] - a[1]) * i / m), (.013, .98, .013)) for i in range(m + 1)]
        B.box('krom', (-L / 2 - .055, .004, 0), (.05, .012, STAIR['w'] + .1)); B.pop()

    def tracks(s):
        """Tavanda düz ray parçaları ve beyaz spotlar; her spot bir ayağa, nişe ya da duvara döner"""
        B, H = s.B, s.H
        tg = [b['a'] for b in s.f['slabs']] + [i['angle'] for i in s.f['items'] if 'angle' in i and i['kind'] not in ('kapi', 'sarmal', 'durbun', 'bank')]
        for k in range(12):
            a = k / 12 * 2 * pi
            if all(abs(math.atan2(sin(a - t), cos(a - t))) > .3 for t in tg) and abs(math.atan2(sin(a + pi / 2), cos(a + pi / 2))) > .5: tg.append(a)
        rr = 2.9; hexa = [(rr * cos(k / 6 * 2 * pi), rr * sin(k / 6 * 2 * pi)) for k in range(6)]
        for (x0, z0), (x1, z1) in zip(hexa, hexa[1:] + hexa[:1]): B.box('beyaz', ((x0 + x1) / 2, H - .025, (z0 + z1) / 2), (rr * .92, .035, .04), (0, -math.atan2(z1 - z0, x1 - x0), 0))
        for t in tg:
            k = (t % (pi / 3)) - pi / 6; d = rr * cos(pi / 6) / cos(k); p = V(d * cos(t), H - .17, d * sin(t)); q = V(5.3 * cos(t), 1.35, 5.3 * sin(t)); s.head(p, q)
            s.spot(p, q, 62, 58)
        for it in s.f['items']:
            if 'at' in it and it.get('solid') is not None and it['kind'] not in ('maket',):
                x, z = it['at']; p = V(x * .35 + .3, H - .17, z * .35 + .9); s.head(p, V(x, .9, z)); s.spot(p, V(x, .9, z), 45, 52)
        s.lights.append(('DISK', (0, H - .05, 0), (0, 0, 0), 120, (1, .90, .78), 2.6))
    def head(s, p, q):
        d = q - p; d /= np.linalg.norm(d); yaw, pit = math.atan2(d[0], d[2]), math.acos(-d[1]); M = tr(*p) @ ry(yaw) @ rx(-pit)
        s.B.push(M); s.B.cyl('beyaz', (0, .02, 0), .038, .15, 12); s.B.pop(); s.L.push(M); s.L.lathe('isik', [(0, 0), (.03, 0)], (0, -.058, 0), 10, inward=False); s.L.lathe('isik', [(0, 0), (.03, 0)], (0, -.058, 0), 10, inward=True); s.L.pop()
        s.B.tube('beyaz', [p + V(0, .03, 0), (p[0], s.H - .03, p[2])], .012)

    # ------------------------------------------------ eşyalar
    def goods(s, y, z, w, n):
        B, r = s.B, s.rnd
        for i in range(n):
            x = -w / 2 + w * (i + .5) / n; k = r.randrange(5)
            if k == 0: s.pot(x, y, z, .7, r.choice(['seramik', 'turkuaz', 'kilacik']))
            elif k == 1: [B.box(r.choice(['kirmizi', 'mavi', 'koyuahsap', 'yesil', 'seramik']), (x - .1 + j * .045, y + .1, z), (.035, .18 + .03 * r.random(), .15)) for j in range(5)]
            elif k == 2: B.box(r.choice(['ahsap', 'seramik']), (x, y + .07, z), (.24, .14, .2))
            elif k == 3: s.plate(x, y + .13, z, .13, r.choice(['img:cini', 'img:cini2', 'img:cini4', 'img:cini5']))
            else: s.pot(x, y, z, .55, r.choice(['turkuaz', 'kil', 'mavi']), True)
    def pot(s, x, y, z, k, mat, vase=False):
        P = [(0, 0), (.06, 0), (.1, .08), (.1, .15), (.05, .25), (.04, .3), (.06, .33)] if vase else [(0, 0), (.06, 0), (.065, .02), (.13, .07), (.16, .12), (.15, .12), (.12, .075), (0, .035)]
        s.B.lathe(mat, [(a * k, b * k) for a, b in P], (x, y, z), 18)
    def plate(s, x, y, z, r, img='img:cini'):
        s.B.push(tr(x, y, z) @ rx(-.25)); s.B.lathe('seramik', [(0, -.01), (r * .6, -.01), (r, .02), (r * .98, .025)], (0, 0, 0), 24, (pi / 2, 0, 0)); s.B.face(img, [(r * .97 * cos(i / 28 * 2 * pi), r * .97 * sin(i / 28 * 2 * pi), .022) for i in range(28)], [(.5 + .5 * cos(i / 28 * 2 * pi), .5 + .5 * sin(i / 28 * 2 * pi)) for i in range(28)], toward=V(0, 0, 9)); s.B.pop()
    def label(s, y, z, w=.5, x=0): s.B.box('celik', (x, y, z), (w, .02, .17), (.7, 0, 0)); s.B.quad('img:etiket', (x, y + .012, z + .012), w - .03, .15, (.7 - pi / 2, 0, 0))
    def item(s, it):
        B, k = s.B, it['kind']; H = s.H
        if 'at' in it: M = tr(it['at'][0], 0, it['at'][1]) @ ry(it.get('rot', 0))
        else: M = wall(it['angle'], it.get('r', WR)) @ ry(it.get('rot', 0))
        slab = next((b for b in s.f['slabs'] if 'angle' in it and abs(b['a'] - it['angle']) < .02), None); zf = (WR - (R - slab['d'])) if slab else -.5     # ayağın yüzü (yerel z)
        B.push(M); getattr(s, 'i_' + k)(it, zf); B.pop()
    def i_kapi(s, it, z): s.B.box('siyah', (0, .012, 1.1), (1.9, .024, 1.1))
    def i_pano(s, it, z):
        w, h = (1.05, 1.75); B = s.B
        for q, img in ((0, 'txt:' + it['id']),): B.box('mor', (0, 1.55, z + .025), (w, h, .03)); B.quad(img, (0, 1.55, z + .042), w - .02, h - .02)
        for x in (-1, 1):
            for y in (-1, 1): B.cyl('krom', (x * (w / 2 - .06), 1.55 + y * (h / 2 - .06), z + .045), .014, .02, 8, (pi / 2, 0, 0))
    def i_mermer(s, it, z): s.B.box('mermer', (0, 1.7, z + .05), (1.0, .8, .1)); s.B.quad('img:osmanli', (0, 1.7, z + .102), .96, .76); s.label(1.12, z + .1)
    def i_kitabe(s, it, z):
        B = s.B; w = 1.12; r = random.Random(len(it['id'])); P = [(-w / 2, 1.42), (-w / 2 + .05, 1.36), (w / 2 - .12, 1.38), (w / 2, 1.46), (w / 2 - .02, 2.02), (w / 2 - .1, 2.1), (-w / 2 + .03, 2.08)]
        for a, b in zip(P, P[1:] + P[:1]): B.face('mermer', [(*a, z), (*b, z), (*b, z + .13), (*a, z + .13)], out=V(0, 1.7, z + .06))
        B.face('img:ceneviz', [(*p, z + .13) for p in P], [(p[0] / w + .5, (p[1] - 1.36) / .74) for p in P], toward=V(0, 1.7, 9))
        for x, y in ((-.3, 1.35), (.3, 1.36), (.05, 2.11)): B.box('krom', (x, y, z + .09), (.05, .06, .14))
        s.label(1.08, z + .1, .6)
    def i_gise(s, it, z):
        B = s.B; B.box('ahsap', (0, .52, 0), (1.7, 1.04, .55)); B.box('mermer', (0, 1.06, 0), (1.8, .05, .65)); B.box('siyah', (.45, 1.26, .02), (.42, .3, .03), (.15, 0, 0)); B.box('siyah', (.45, 1.1, .04), (.12, .06, .12)); B.quad('img:logo', (0, .6, .281), .5, .5); s.pot(-.6, 1.085, 0, .6, 'turkuaz', True)
    def i_turnike(s, it, z):
        for x in (-1.0, 0, 1.0):
            s.B.box('krom', (x, .5, 0), (.16, 1.0, .75)) if x else None
        for x in (-.9, .9): s.G.push(s.B.T[-1]); s.G.box('cam', (x * .55, .75, 0), (.5, .7, .012)); s.G.pop()
    def i_raf(s, it, z):
        B = s.B; w = 1.75
        for q in (-1, 1): B.box('celik', (q * w / 2, 1.15, .1), (.04, 2.3, .04), (.05, 0, 0)); B.box('celik', (q * w / 2, 1.15, -.28), (.04, 2.3, .04))
        for y in (.25, .75, 1.22, 1.68, 2.1): B.box('ahsap', (0, y, -.09), (w + .1, .035, .42)); s.goods(y + .018, -.06, w - .15, 6)
    def i_kilim(s, it, z):
        B = s.B; d = .5; B.box('koyuahsap', (0, 1.05, -.42), (1.45, 2.1, .04))
        for q in (-1, 1): B.box('koyuahsap', (q * .72, 1.05, -.18), (.05, 2.1, d)); B.push(tr(q * .74, 1.05, .07) @ ry(q * .55)); B.box('koyuahsap', (q * .3, 0, 0), (.6, 2.0, .035)); B.pop()
        for y in (.1, .62, 2.1): B.box('koyuahsap', (0, y, -.18), (1.5, .05, d + .04))
        for i in range(5): B.box('img:kilim%d' % (i % 3), (0, .15 + i * .085, -.16), (1.1 - .08 * (i % 2), .075, .38))
        B.tube('celik', [(-.7, 1.95, -.15), (.7, 1.95, -.15)], .012)
        for i, x in enumerate((-.42, 0, .42)): B.quad('img:kilim%d' % i, (x, 1.35, -.12 + .05 * (i % 2)), .4, 1.15)
    def shirt(s, x, y, z, r=0):
        P = [(-.2, -.36), (.2, -.36), (.2, .1), (.3, .02), (.37, .12), (.2, .32), (.08, .35), (0, .3), (-.08, .35), (-.2, .32), (-.37, .12), (-.3, .02), (-.2, .1)]; B = s.B; B.push(tr(x, y, z) @ ry(r))
        parts = [[P[0], P[1], P[2], P[5], P[6], P[7], P[8], P[9], P[12]], [P[2], P[3], P[4], P[5]], [P[12], P[9], P[10], P[11]]]
        for zz, t in ((.03, 9), (-.03, -9)):
            for p in parts: B.face('img:tisort', [(a, b, zz) for a, b in p], [((a + .37) / .74 if t > 0 else .02, (b + .36) / .71) for a, b in p], toward=V(0, 0, t))
        B.pop()
    def i_aski(s, it, z):
        B = s.B
        for x in (-.09, .09): B.box('celik', (x, .85, 0), (.025, 1.7, .025))
        for y in (.03, .35, .6, 1.68): B.box('celik', (0, y, 0), (.3 if y < 1 else .22, .025, .34))
        for y in (.4, .65): [B.box('kirmizi', (0, y + .03 + j * .035, .02), (.27, .03, .3)) for j in range(4)]
        for q in (0, 1, 2, 3): s.shirt(0, 1.22, .19 - q * .11)
        B.cyl('mor', (0, 1.8, 0), .1, .1, 16); B.cyl('mor', (0, 1.755, .03), .15, .012, 16)
    def i_blok(s, it, z):
        B = s.B; B.box('mermer', (0, .27, 0), (1.55, .54, .8)); B.quad('img:kilimyesil', (0, .546, 0), 1.1, .72, (-pi / 2, 0, .35)); B.cyl('siyah', (.05, .58, 0), .07, .06, 16)
        for q in (1,): B.face('img:kilimyesil', [(-.2, .545, .405), (.45, .545, .405), (.35, .2, .408), (-.05, .3, .408)], [(0, 1), (1, 1), (.9, .4), (.2, .6)], toward=V(0, .4, 9))
    def i_sehpa(s, it, z):
        B = s.B; P = [(.62 * cos(t) * (1 + .18 * cos(2 * t)), .36 * sin(t) + .1 * cos(t) ** 2) for t in [i / 28 * 2 * pi for i in range(28)]]; B.prism('ahsap', P, .42, .46)
        for x, zz in ((-.45, 0), (.45, 0), (0, .28), (.05, -.2)): B.tube('ahsap', [(x * .85, .43, zz), (x * 1.05, 0, zz * 1.3)], .017)
        for i in range(9): B.cyl(s.rnd.choice(['siyah', 'koyuahsap', 'kirmizi', 'seramik']), (-.35 + (i % 5) * .15, .53, -.03 + (i // 5) * .16), .035, .14, 12)
        B.push(tr(-1.05, 0, .55) @ ry(.9)); s.chair(); B.pop()
    def chair(s):
        B = s.B
        for x, zz in ((-.24, .22), (.24, .22), (-.22, -.2), (.22, -.2)): B.tube('koyuahsap', [(x, .42, zz), (x * 1.15, 0, zz * 1.2)], .017)
        B.box('img:kilim0', (0, .46, 0), (.52, .1, .48)); B.box('img:kilim0', (0, .8, -.25), (.5, .4, .08), (-.2, 0, 0))
        for q in (-1, 1): B.tube('koyuahsap', [(q * .27, .46, -.22), (q * .29, .68, -.1), (q * .29, .66, .24), (q * .27, .42, .22)], .016)
    def i_manken(s, it, z):
        B = s.B; B.lathe('ten', [(.02, .85), (.15, .88), (.17, 1.0), (.13, 1.15), (.17, 1.33), (.19, 1.42), (.09, 1.52), (.05, 1.56), (.05, 1.62), (0, 1.63)], (0, 0, 0), 20); B.cyl('celik', (0, .43, 0), .015, .86, 8); B.cyl('celik', (0, .015, 0), .17, .03, 20)
        B.lathe('seramik', [(.27, .62), (.18, .98), (.145, 1.14), (.185, 1.33), (.2, 1.4)], (0, 0, 0), 20)
    def i_videoduvar(s, it, z):
        B = s.B; w, h = 3.7, 2.15; B.box('siyah', (0, h / 2 + .12, -.12), (w + .06, h + .1, .2)); s.L.push(B.T[-1])
        for i in range(4):
            for j in range(4): s.L.quad('img:hezarfen', (-w / 2 + (i + .5) * w / 4, .15 + (j + .5) * h / 4, -.01), w / 4 - .008, h / 4 - .008, uv=(i / 4, j / 4, (i + 1) / 4, (j + 1) / 4))
        s.L.pop(); c = (B.T[-1] @ V(0, 1.3, .05, 1))[:3]; t = (B.T[-1] @ V(0, .9, 4, 1))[:3]; s.area(c, t, 90, w, h, (.78, .9, 1))
        for i in range(24): B.box('siyah' if i % 2 else 'img:sari', (-w / 2 + (i + .5) * w / 24, .004, .55), (w / 24, .006, .07))
    def i_rasat(s, it, z):
        """Rasathane sergisi (kullanıcının 2. kat fotoğrafına göre): gri-kahve kavisli pano, ortada bordürlü minyatür, iki ayaklı parlak kavisli masa,
        cam vitrinde kutulu rubu tahtası, sekstant ve dürbün; dışında kaideli usturlaplar ve ahşap kutu"""
        B = s.B; a0 = .33; Rr = R - .35; N = 40; D, Y, TH, TOP = .66, .84, .07, 2.36; o = V(0, 1.4, WR); UP = V(0, 99, 0)
        P = lambda t, r, y: (r * sin(t), y, WR - r * cos(t)); T = [-a0 + 2 * a0 * i / N for i in range(N + 1)]; ayak = .1 / (Rr - D)
        for i, (t0, t1) in enumerate(zip(T, T[1:])):
            u0, u1 = i / N, (i + 1) / N; lo, hi, m = (0, .4, 'txt:k2-rasat') if u1 <= .401 else (.4, .65, 'img:rasathane') if u1 <= .651 else (.65, 1, 'txt:k2-rasat2'); U = lambda u: (u - lo) / (hi - lo)
            q = lambda mat, r0, y0, r1, y1, **k: B.face(mat, [P(t0, r0, y0), P(t1, r0, y0), P(t1, r1, y1), P(t0, r1, y1)], **k)
            q(m, Rr, Y, Rr, TOP, uvs=[(U(u0), 0), (U(u1), 0), (U(u1), 1), (U(u0), 1)], toward=o, smooth=True); q('sergipano', Rr, TOP, Rr + .08, TOP, toward=UP)
            q('lake', Rr, Y, Rr - D, Y, toward=UP, smooth=True); q('lake', Rr - D, Y - TH, Rr - D, Y, toward=o, smooth=True); q('lake', Rr, Y - TH, Rr - D, Y - TH, toward=-UP); q('lake', Rr - .14, 0, Rr - .14, Y - TH, toward=o, smooth=True)
        for g in (-1, 1):                                                   # yan ayaklar ve panonun yan kenarı
            t0, t1 = g * a0, g * (a0 - ayak); d = V(g * 50, .4, .5); B.face('sergipano', [P(t0, Rr, 0), P(t0, Rr + .08, 0), P(t0, Rr + .08, TOP), P(t0, Rr, TOP)], toward=d); B.face('lake', [P(t0, Rr - D, 0), P(t0, Rr, 0), P(t0, Rr, Y), P(t0, Rr - D, Y)], toward=d)
            B.face('lake', [P(t1, Rr - D, 0), P(t1, Rr - .14, 0), P(t1, Rr - .14, Y - TH), P(t1, Rr - D, Y - TH)], toward=-d); B.face('lake', [P(t0, Rr - D, 0), P(t1, Rr - D, 0), P(t1, Rr - D, Y - TH), P(t0, Rr - D, Y - TH)], toward=o)
        on = lambda t, r=.33: B.push(tr(*P(t, Rr - r, Y)) @ ry(-t))
        def levha(img, w, d):                                               # eğik bilgi levhası
            B.box('sergipano', (0, .024, 0), (w, .008, d), (.3, 0, 0)); B.quad(img, (0, .0285, .0014), w - .006, d - .006, (.3 - pi / 2, 0, 0)); B.box('siyah', (0, .01, -d * .3), (w * .8, .02, .02))
        def usturlap(k):                                                    # pirinç usturlap, ahşap takozda
            B.push(tr(0, 0, 0) @ ry(-.12)); B.prism('ahsap', [(-.07 * k, -.04 * k), (.07 * k, -.04 * k), (.07 * k, .045 * k), (-.07 * k, .045 * k)], 0, .035 * k); B.box('ahsap', (0, .045 * k, 0), (.1 * k, .03 * k, .05 * k)); B.push(tr(0, .155 * k, 0) @ rx(-.16)); n = 36; C = [(.105 * k * cos(i / n * 2 * pi), .105 * k * sin(i / n * 2 * pi)) for i in range(n)]
            B.cyl('pirinc', (0, 0, -.006 * k), .108 * k, .014 * k, n, (pi / 2, 0, 0)); B.face('img:usturlap', [(x, y, .0022 * k) for x, y in C], [(.5 + x / (.212 * k), .5 + y / (.212 * k)) for x, y in C], toward=V(0, 0, 9)); B.tube('pirinc', [(x * 1.02, y * 1.02, .001) for x, y in C], .0045 * k, 6, closed=True); B.cyl('pirinc', (0, 0, .008 * k), .01 * k, .016 * k, 12, (pi / 2, 0, 0))
            B.face('pirinc', [(-.045 * k, .096 * k, .001), (.045 * k, .096 * k, .001), (.014 * k, .142 * k, .001), (-.014 * k, .142 * k, .001)], toward=V(0, 0, 9)); B.face('pirinc', [(-.045 * k, .096 * k, -.012 * k), (.045 * k, .096 * k, -.012 * k), (.014 * k, .142 * k, -.012 * k), (-.014 * k, .142 * k, -.012 * k)], toward=V(0, 0, -9)); B.tube('pirinc', [(.02 * k * cos(t), .158 * k + .02 * k * sin(t), -.005 * k) for t in [i / 16 * 2 * pi for i in range(16)]], .0035 * k, 6, closed=True); B.pop(); B.pop()
        K = [(-.1, 0), (.1, 0)] + [(.1 * cos(i / 18 * pi), .05 + .15 * sin(i / 18 * pi)) for i in range(19)]           # rubu kutusunun kapağı: bir kenarı düz, öteki sivri yay
        def kanat(ic, k, ust):
            """Kutu kanadı: `ust` ise iç yüz yukarı bakar, değilse aşağı (dik duran kapak)"""
            A = [(x * k, zz * k) for x, zz in K]; B.prism('ahsapkutu', A, 0, .022 * k); y = .0225 * k if ust else -.0005; I = [(x * .88, .012 * k + zz * .9) for x, zz in A]; B.face(ic, [(x, y, zz) for x, zz in I], [((x / k + .1) / .2, zz / k / .2) for x, zz in I], toward=V(0, 99 if ust else -99, 0))
        # cam vitrin
        on(.035, .3); w, h, d = 1.02, .43, .46; B.box('#dfe6df', (0, .008, 0), (w - .02, .016, d - .02)); s.G.push(B.T[-1]); s.G.box('cam', (0, h / 2, 0), (w, h, d), skip='b'); s.G.pop()
        for x in (-1, 1):
            for zz in (-1, 1): B.box('camkenar', (x * w / 2, h / 2, zz * d / 2), (.007, h, .007))
            B.box('camkenar', (x * w / 2, h, 0), (.007, .007, d))
        for zz in (-1, 1): B.box('camkenar', (0, h, zz * d / 2), (w, .007, .007))
        B.push(tr(-.3, .016, -.045) @ ry(.3)); kanat('img:rubu', 1.12, True); B.push(tr(0, .024, 0) @ rx(-(pi / 2 + .16))); kanat('#2b1d15', 1.12, False); B.pop(); [B.cyl('pirinc', (x, .024, -.004), .006, .04, 8, (0, 0, pi / 2)) for x in (-.06, .06)]; B.pop()
        # sekstant: 60° yay, iki kol, gösterge kolu, aynalar, dürbün
        B.push(tr(.12, .016, -.02)); B.box('#e8e4d8', (0, .018, 0), (.2, .036, .13)); B.cyl('pirinc', (0, .06, 0), .007, .06, 10); B.push(tr(0, .315, 0) @ ry(-.35)); q = .235; A = [(q * sin(t), -q * cos(t), 0) for t in [-.56 + i / 20 * 1.12 for i in range(21)]]
        B.tube('pirinc', A, .009, 8); B.tube('pirinc', [(x * .87, y * .87, 0) for x, y, _ in A], .0045, 6); [B.tube('pirinc', [(0, 0, 0), (x * 1.0, y * 1.0, 0)], .0065, 8) for x, y, _ in (A[0], A[-1])]; B.tube('demir', [(-.06, -.115, 0), (.06, -.115, 0)], .005, 6); B.tube('pirinc', [(0, .01, .013), (.07, -.24, .013)], .0062, 8); B.cyl('pirinc', (0, 0, .006), .022, .022, 18, (pi / 2, 0, 0)); B.box('#b9cdd0', (.006, .02, .022), (.045, .04, .005), (0, .5, 0)); B.box('#6d2c22', (-.055, -.07, .02), (.004, .035, .03)); B.box('#b9cdd0', (-.075, -.1, .02), (.004, .034, .03))
        B.push(tr(.055, -.085, .034) @ rz(pi / 2 + .1)); B.cyl('pirinc', (0, 0, 0), .0125, .13, 14); B.cyl('siyah', (0, -.075, 0), .0155, .025, 14); B.cyl('siyah', (0, .07, 0), .0145, .014, 14); B.pop(); B.pop(); B.pop()
        # ince çubukta el dürbünü
        B.push(tr(.37, .016, -.03)); B.cyl('siyah', (0, .006, 0), .032, .012, 20); B.cyl('siyah', (0, .13, 0), .0042, .25, 8); B.push(tr(0, .265, 0) @ ry(.5) @ rz(1.2)); B.cyl('pirinc', (0, -.05, 0), .017, .1, 16); B.cyl('demir', (0, .035, 0), .0215, .09, 16); B.cyl('pirinc', (0, .084, 0), .024, .012, 16); B.cyl('siyah', (0, -.105, 0), .0195, .014, 16); B.pop(); B.pop(); B.pop()
        on(.035, .6); levha('img:rasatlevha', .86, .1); B.pop()
        on(-.2, .3); usturlap(1.3); B.pop(); on(-.165, .5); levha('img:rasatlevha1', .26, .15); B.pop()
        on(.235, .24); B.push(tr(.06, .012, -.05) @ rx(-(pi / 2 - .02 + .12)) @ rz(0)); kanat('ahsapkutu', 1.15, False); B.pop(); B.pop(); on(.215, .36); usturlap(.72); B.pop(); on(.25, .52); levha('img:rasatlevha2', .24, .13); B.pop()
        g = lambda x, y, zz: (B.T[-1] @ V(x, y, zz, 1))[:3]; [s.spot(g(x, 3.25, 1.9), g(x * .8, 1.35, -.1), 34, 62) for x in (-.95, .15, 1.15)]
    def i_totem(s, it, z):
        """3. kat ortası: ahşap yuvarlak kaide, gravürlü yüksek pano ve siyah çelik çerçeveler"""
        B = s.B; B.cyl('ahsap', (0, .05, 0), 1.0, .1, 48); B.box('beyaz', (0, 1.45, 0), (1.5, 2.7, .12), skip=''); B.quad('img:pano3', (0, 1.45, .062), 1.5, 2.7); B.quad('img:pano3', (0, 1.45, -.062), 1.5, 2.7, (0, pi, 0))
        for x in (.82, 1.0):
            for zz in (-.22, .22): B.box('celik', (x if x < .9 else .82, 1.5, zz), (.03, 2.8, .03)) if x < .9 else None
        for y in (.35, 1.2, 2.05, 2.88): B.box('celik', (.82, y, 0), (.03, .03, .46))
    def i_izgara(s, it, z):
        """Kavisli ahşap çerçeve, tel ızgara, asılı gravürler"""
        B = s.B; a0 = .3; Rr = R - .55; P = lambda t, r, y: (r * sin(t), y, WR - r * cos(t)); N = 18; y0, y1 = .3, 2.5
        T = [-a0 + 2 * a0 * i / N for i in range(N + 1)]
        for y in (y0, y1): [B.face('ahsap', [P(t0, Rr - o, y + dy), P(t1, Rr - o, y + dy), P(t1, Rr - o2, y + dy2), P(t0, Rr - o2, y + dy2)], out=V(*P((t0 + t1) / 2, Rr, y))) for t0, t1 in zip(T, T[1:]) for o, dy, o2, dy2 in ((.06, -.06, .06, .06), (-.06, -.06, -.06, .06), (.06, .06, -.06, .06), (.06, -.06, -.06, -.06))]
        for t in (-a0, a0): B.push(tr(*P(t, Rr, (y0 + y1) / 2)) @ ry(-t)); B.box('ahsap', (0, 0, 0), (.12, y1 - y0, .12)); B.pop()
        for i in range(25): t = -a0 + 2 * a0 * i / 24; p = P(t, Rr, 0); B.box('celik', (p[0], (y0 + y1) / 2, p[2]), (.004, y1 - y0, .004), (0, -t, 0), skip='tbk')
        for j in range(18): y = y0 + (y1 - y0) * j / 18; B.tube('celik', [P(t, Rr, y) for t in T[::3]], .0025, 3)
        for img, t, y, w, h in (('comidas', -.225, 1.5, .5, .88), ('flandin', -.1, 1.72, .42, .63), ('amicis', .035, 1.88, .62, .43), ('spry', -.095, 1.0, .3, .56), ('isaac', .015, 1.18, .27, .56), ('dunn', .1, 1.25, .42, .27), ('lemaitre', .205, 1.55, .54, .83)):
            B.push(tr(*P(t, Rr - .03, y)) @ ry(-t)); B.box('mor', (0, 0, 0), (w + .08, h + .08, .012)); B.quad('img:' + img, (0, 0, .008), w, h); B.pop()
    def i_tv(s, it, z):
        B = s.B; B.box('ahsap', (0, 1.4, -.1), (1.5, 2.8, .35)); B.box('siyah', (0, 1.5, .1), (1.16, .7, .05)); B.quad('img:logo', (0, 2.25, .078), .5, .5); s.L.push(B.T[-1]); s.L.quad('img:tanitim', (0, 1.5, .127), 1.1, .64); s.L.pop()
    def i_askifoto(s, it, z):
        B = s.B; B.box('ahsap', (0, s.H - .14, .0), (2.7, .22, .12))
        for img, x, y, w, h, zz in (('foto1', -.82, 1.72, .72, 1.12, 0), ('foto2', .02, 2.12, .66, .9, .06), ('foto3', .1, 1.0, .74, .9, .02), ('foto4', .9, 1.65, .62, 1.0, .05)):
            B.box('mor', (x, y, zz), (w + .1, h + .1, .015)); B.quad('img:' + img, (x, y, zz + .009), w, h)
            for q in (-1, 1): B.tube('krom', [(x + q * w * .35, y + h / 2, zz), (x + q * w * .35, s.H - .2, zz)], .003, 3)
    def i_amfora(s, it, z):
        B = s.B; B.box('celik', (0, 1.0, -.25), (.05, 2.0, .05)); B.box('celik', (0, 1.32, -.25), (1.0, .05, .05))
        for x in (-.48, .48): B.box('celik', (x, .95, -.25), (.045, 1.9, .045))
        F = [[(0, -.24), (.06, -.23), (.2, -.08), (.23, .06), (.17, .19), (.07, .26), (.085, .33), (.06, .33)], [(0, -.36), (.04, -.34), (.11, -.12), (.14, .08), (.13, .2), (.06, .3), (.075, .37), (.05, .37)]]
        for x, y, k, m in ((-.48, 1.78, 0, 'kil'), (.48, 1.78, 0, 'kil'), (0, 1.72, 1, 'kil'), (-.48, 1.02, 0, 'kil'), (.48, 1.02, 0, 'kilacik')):
            B.lathe(m, F[k], (x, y, -.12), 24); r0 = .07
            for q in (-1, 1): B.tube(m, [(x + q * .075, y + .29, -.12), (x + q * .15, y + .32, -.12), (x + q * .19, y + .24, -.12), (x + q * .165, y + .14, -.12)], .02)
        for x in (-.6, .6): B.box('siyah', (x, .4, .42), (.025, .8, .025))
        B.box('siyah', (0, .8, .42), (1.22, .025, .025)); B.box('mor', (0, .84, .46), (.85, .02, .24), (.6, 0, 0)); B.quad('txt:k4-amfora', (0, .853, .467), .83, .22, (.6 - pi / 2, 0, 0)); s.G.push(B.T[-1]); s.G.quad('cam', (0, .42, .42), 1.18, .72); s.G.pop()
        s.spot((B.T[-1] @ V(0, 2.2, 1.1, 1))[:3], (B.T[-1] @ V(0, 1.3, -.3, 1))[:3], 34, 75)
    def i_zincir(s, it, z):
        """Dövme demir zincir: iki yandaki ayaklarda kancaya asılı, yerde kıvrılıyor"""
        B = s.B; pts = [(-1.75, 1.0, -.52), (-1.7, .55, -.4), (-1.55, .12, -.2), (-1.2, .07, .15), (-.8, .07, .05), (-.6, .07, -.4), (-.35, .07, -1.0), (.05, .07, -1.25), (.35, .07, -.95), (.5, .07, -.4), (.75, .07, .1), (1.2, .07, .2), (1.55, .12, -.2), (1.7, .55, -.4), (1.75, 1.0, -.52)]
        P = [V(*p) for p in pts]; path = []
        for i in range(len(P) - 1):
            p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(12): t = k / 12; path.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
        L = np.cumsum([0] + [np.linalg.norm(b - a) for a, b in zip(path, path[1:])]); step = .205; n = int(L[-1] / step)
        for i in range(n):
            c = V(*[np.interp((i + .5) * step, L, [p[j] for p in path]) for j in range(3)]); d = V(*[np.interp((i + .9) * step, L, [p[j] for p in path]) - np.interp((i + .1) * step, L, [p[j] for p in path]) for j in range(3)]); d /= np.linalg.norm(d)
            up = V(0, 1, 0) if abs(d[1]) < .9 else V(0, 0, 1); sd = np.cross(d, up); sd /= np.linalg.norm(sd); up = np.cross(sd, d); q = sd if i % 2 else (sd * .35 + up * .94); q = q / np.linalg.norm(q)
            B.tube('demir', [c + d * (.155 * cos(t)) + q * (.062 * sin(t)) for t in [j / 14 * 2 * pi for j in range(14)]], .024, 6, closed=True)
        for x in (-1.75, 1.75): B.box('celik', (x, 1.06, -.62), (.05, .05, .25))
    def i_harita(s, it, z):
        B = s.B; B.box('siyah', (0, 1.72, z + .05), (1.3, .78, .07)); s.L.push(B.T[-1]); s.L.quad('img:harita', (0, 1.72, z + .087), 1.24, .72); s.L.pop(); B.quad('img:sepya', (0, .72, z + .01), 1.34, 1.0)
    def i_dock(s, it, z):
        B = s.B; B.box('siyah', (0, .02, 0), (.42, .04, .42)); B.box('siyah', (0, .5, 0), (.24, .95, .22)); B.box('siyah', (0, .98, .02), (.62, .03, .42), (.12, 0, 0)); B.box('mermer', (0, 1.17, -.02), (.5, .34, .16)); B.quad('img:dock', (0, 1.17, .062), .48, .32); s.label(.86, .2, .36)
        X = ((-.95, -.1), (-.85, .75), (.85, .75), (.95, -.1))
        for x, zz in X: B.cyl('krom', (x, .02, zz), .16, .03, 24); B.cyl('krom', (x, .5, zz), .027, .95, 12); B.cyl('siyah', (x, .98, zz), .036, .1, 12)
        for (a, b), (c, d) in zip(X, X[1:]): m = V((a + c) / 2, .92, (b + d) / 2); B.box('kirmizi', m, (math.hypot(c - a, d - b) - .06, .05, .004), (0, -math.atan2(d - b, c - a), 0))
    def i_vitrin(s, it, z):
        """Boydan boya cam vitrin: beyaz kaide, basamaklı sergi kutuları, tepede ışık"""
        B, r = s.B, random.Random(it['id']); w, d, h = .95, .62, 2.35; B.box('beyaz', (0, .36, 0), (w, .72, d)); B.box('beyaz', (0, h + .05, 0), (w, .1, d)); B.box('beyaz', (0, 1.5, -d / 2 + .02), (w - .04, 1.6, .03))
        for x in (-1, 1): B.box('krom', (x * (w / 2 - .01), 1.51, d / 2 - .01), (.018, 1.6, .018)); B.box('krom', (x * (w / 2 - .01), 1.51, -d / 2 + .01), (.018, 1.6, .018))
        k = int(it['id'][-1]); getattr(s, f'v_{k}')(-d / 2 + .036); B.quad(f'img:etiket{k}', (0, .56, d / 2 + .004), .62, .18); s.G.push(B.T[-1]); s.G.box('cam', (0, 1.51, 0), (w, 1.58, d), skip='tbk'); s.G.pop()
        s.spot((B.T[-1] @ V(0, 2.28, .12, 1))[:3], (B.T[-1] @ V(0, .8, -.05, 1))[:3], 16, 95); s.L.push(B.T[-1]); s.L.quad('isik', (0, 2.296, .05), .3, .06, (pi / 2, 0, 0)); s.L.pop()
    # her vitrinin kendi parçaları, kaide düzeni ve duvarı var (zk: arka yüz)
    def kaide(s, L): [s.B.box('beyaz', (x, .72 + h / 2, z), (w, h, d)) for x, z, w, d, h in L]
    def lat(s, mat, P, c, k=1, rot=(0, 0, 0), seg=22): s.B.lathe(mat, [(a * k, b * k) for a, b in P], c, seg, rot)
    def kandil(s, x, y, z, mat, r=0):
        """Yağ kandili: yassı gövde, uzun burun, halka kulp"""
        B = s.B; B.push(tr(x, y, z) @ ry(r)); s.lat(mat, [(0, 0), (.032, 0), (.055, .02), (.05, .038), (.02, .046), (.016, .04), (0, .038)], (0, 0, 0)); B.tube(mat, [(0, .02, .035), (0, .026, .07), (0, .036, .1)], .017, 8); B.cyl('siyah', (0, .042, .104), .009, .012, 8); B.tube(mat, [(0, .012 + .02 + .022 * sin(t), -.05 - .02 + .02 * cos(t)) for t in [i / 10 * 2 * pi for i in range(10)]], .007, 6, closed=True); B.pop()
    def fincan(s, x, y, z, mat, bez):
        """Kulpsuz kahve fincanı ve tabağı"""
        s.lat('seramik', [(0, 0), (.03, 0), (.052, .012), (.05, .015), (0, .006)], (x, y, z)); s.lat(mat, [(0, .008), (.016, .008), (.024, .02), (.034, .052), (.031, .052), (.02, .022), (0, .018)], (x, y, z)); s.lat(bez, [(.0275, .028), (.0325, .042)], (x, y, z))
    def v_1(s, zk):                                              # sırlı kâse ve tabaklar: duvarda üç, basamakta iki, önde devrik kâse
        s.kaide([(-.24, -.12, .4, .26, .16), (.24, -.12, .4, .26, .34), (.0, .16, .8, .2, .06)])
        for x, y, r, im in ((-.25, 1.86, .15, 'img:cini3'), (.12, 1.66, .2, 'img:cini2'), (-.27, 1.44, .12, 'img:cini5')): s.plate(x, y, zk + .06, r, im)
        s.plate(-.24, 1.02, -.12, .135, 'img:cini4'); s.pot(.24, 1.06, -.12, .95, 'yesil'); s.lat('kilacik', [(0, 0), (.04, 0), (.045, .015), (.1, .06), (.115, .1), (.107, .1), (.09, .062), (0, .03)], (-.2, .865, .17), 1, (1.15, 0, .2)); s.lat('turkuaz', [(0, 0), (.035, 0), (.05, .03), (.055, .07), (.049, .07), (.04, .03), (0, .02)], (.1, .78, .17)); s.lat('kil', [(0, 0), (.03, 0), (.045, .025), (.05, .055), (.044, .055), (0, .015)], (.29, .78, .16))
    def v_2(s, zk):                                              # amfora, testi, kandiller, sikkeler
        B = s.B; s.kaide([(-.26, -.06, .3, .34, .1), (.22, -.14, .42, .22, .42), (.2, .12, .44, .24, .14)])
        s.lat('kil', [(0, 0), (.018, .02), (.05, .12), (.1, .3), (.115, .44), (.09, .54), (.04, .6), (.035, .72), (.05, .74), (.038, .75), (.03, .72)], (-.26, .84, -.06)); [B.tube('kil', [(-.26 + q * .038, 1.53, -.06), (-.26 + q * .115, 1.5, -.06), (-.26 + q * .13, 1.42, -.06), (-.26 + q * .1, 1.35, -.06)], .013, 8) for q in (-1, 1)]; B.tube('siyah', [(-.26 + .07 * cos(t), .93, -.06 + .07 * sin(t)) for t in [i / 24 * 2 * pi for i in range(24)]], .007, 5, closed=True); [B.tube('siyah', [(-.26 + .07 * cos(t), .93, -.06 + .07 * sin(t)), (-.26 + .1 * cos(t), .82, -.06 + .1 * sin(t))], .006, 5) for t in (.5, 2.6, 4.7)]
        s.lat('kilacik', [(0, 0), (.05, 0), (.08, .05), (.085, .12), (.05, .19), (.032, .23), (.04, .28), (.034, .28), (.025, .23)], (.14, 1.14, -.14)); B.tube('kilacik', [(.178, 1.4, -.14), (.235, 1.38, -.14), (.24, 1.31, -.14), (.215, 1.25, -.14)], .011, 8); s.lat('kil', [(0, 0), (.035, 0), (.055, .04), (.04, .09), (.045, .11), (.036, .11)], (.34, 1.14, -.13))
        [s.kandil(x, .86, z, m, r) for x, z, m, r in ((.06, .13, 'kil', .5), (.2, .1, 'siyah', -.2), (.34, .14, 'kilacik', -.7))]; B.box('mor', (-.05, 1.72, zk + .012), (.62, .26, .02)); r = random.Random(5)
        for i in range(6):
            for j in range(2): B.cyl(r.choice(['altin', 'krom', 'demir', 'altin']), (-.3 + i * .1, 1.775 - j * .11, zk + .028), r.uniform(.024, .036), .008, 16, (pi / 2, 0, 0))
    def v_3(s, zk):                                              # Osmanlı: büyük çiçekli tabak, ibrik, fincanlar, lüleler
        B = s.B; s.kaide([(.0, -.14, .9, .2, .3), (-.27, .12, .3, .24, .1)]); s.plate(0, 1.72, zk + .07, .235, 'img:cini')
        s.lat('altin', [(0, 0), (.05, 0), (.045, .02), (.03, .035), (.075, .1), (.08, .15), (.045, .22), (.022, .27), (.03, .31), (.035, .32), (.022, .35), (.006, .38), (0, .39)], (-.27, 1.02, -.13)); B.tube('altin', [(-.2, 1.13, -.13), (-.13, 1.19, -.13), (-.115, 1.28, -.13), (-.085, 1.34, -.13)], .011, 8); B.tube('altin', [(-.3, 1.32, -.13), (-.37, 1.3, -.13), (-.38, 1.2, -.13), (-.345, 1.13, -.13)], .009, 8); s.lat('mavi', [(0, 0), (.045, 0), (.07, .05), (.065, .1), (.022, .16), (.018, .26), (.027, .28), (.02, .28)], (.02, 1.02, -.14)); s.plate(.28, 1.15, -.13, .11, 'img:cini6')
        [s.fincan(x, .82, z, 'seramik', b) for x, z, b in ((-.34, .1, 'mavi'), (-.21, .15, 'kirmizi'))]
        for k in range(5): x = .02 + k * .095; m = ('kirmizi', 'kil', 'demir', 'kil', 'kirmizi')[k]; s.lat(m, [(0, 0), (.018, .002), (.024, .02), (.017, .034), (.023, .056), (.018, .056), (.012, .03), (0, .02)], (x, .725, .16)); B.tube(m, [(x, .738, .172), (x, .744, .2), (x, .752, .222)], .0105, 8); B.cyl('altin', (x, .752, .224), .012, .006, 10, (pi / 2, 0, 0))
    def v_4(s, zk):                                              # cam kaplar, çini parçaları, şamdan
        B = s.B; s.kaide([(-.29, -.1, .26, .26, .5), (.02, -.12, .3, .22, .24), (.31, -.08, .24, .28, .1)])
        for i, (x, y, im, r) in enumerate(((-.22, 1.94, 'img:karo1', .0), (.02, 1.93, 'img:karo2', .05), (.26, 1.95, 'img:karo3', -.04), (.13, 1.68, 'img:karo2', .0), (-.1, 1.69, 'img:karo1', -.06))):
            w = .2; P = [(-.1, -.1), (.1, -.1), (.1, .1), (-.1, .1)] if i % 2 == 0 else [(-.1, -.1), (.1, -.1), (.1, .03), (.045, .055), (.02, .1), (-.1, .1)]; B.push(tr(x, y, zk + .02) @ rz(r)); B.face(im, [(a, b, 0) for a, b in P], [(a / w + .5, b / w + .5) for a, b in P], toward=V(0, 0, 9)); [B.face('kilacik', [(*a, 0), (*b, 0), (*b, -.018), (*a, -.018)], out=V(0, 0, -.009)) for a, b in zip(P, P[1:] + P[:1])]; B.pop()
        for x, y, zz, m, P in ((-.33, 1.22, -.1, 'mavi', [(0, 0), (.035, 0), (.04, .06), (.036, .13), (.012, .17), (.011, .24), (.017, .25), (.01, .25)]), (-.22, 1.22, -.06, 'turkuaz', [(0, 0), (.03, 0), (.032, .1), (.034, .12), (.028, .12), (.026, .01), (0, .01)]), (-.02, .96, -.12, 'yesil', [(0, 0), (.05, 0), (.065, .05), (.06, .1), (.02, .15), (.018, .2), (.028, .215), (.02, .215)]), (.09, .96, -.1, 'mavi', [(0, 0), (.022, 0), (.03, .05), (.014, .09), (.02, .1), (.012, .1)])): s.lat(m, P, (x, y, zz))
        s.lat('altin', [(0, 0), (.09, 0), (.085, .015), (.03, .045), (.018, .06), (.028, .1), (.016, .14), (.016, .26), (.034, .28), (.034, .295), (.018, .3), (.02, .34), (.012, .34)], (.31, .82, -.08)); B.cyl('seramik', (.31, 1.2, -.08), .011, .1, 10); r = random.Random(9)
        for k in range(7): B.push(tr(-.36 + k * .1, .722, .17 + r.uniform(-.03, .03)) @ ry(r.uniform(-1, 1)) @ rz(r.uniform(-.1, .1))); m = r.choice(['kil', 'turkuaz', 'kilacik', 'yesil', 'seramik']); B.prism(m, [(-.035, -.02), (.02, -.03), (.04, .01), (.0, .035), (-.03, .02)], 0, .012); B.pop()
    def i_bank(s, it, z):
        """Kavisli meşe bank"""
        B = s.B; r0, r1, a0, y = 1.9, 2.3, .42, .45; C = -2.1; P = lambda t, r: (r * sin(t), C + r * cos(t)); T = [-a0 + 2 * a0 * i / 12 for i in range(13)]
        B.prism('ahsap', [P(t, r0) for t in T] + [P(t, r1) for t in T[::-1]], y - .05, y)
        for t in (-a0 + .02, 0, a0 - .02): x, zz = P(t, (r0 + r1) / 2); B.box('ahsap', (x, (y - .05) / 2, zz), (.045, y - .05, .38), (0, t, 0))
    def i_durbun(s, it, z):
        B = s.B; B.cyl('gri', (0, .02, 0), .17, .04, 20); B.cyl('gri', (0, .6, 0), .04, 1.2, 12)
        B.push(tr(0, 1.32, 0) @ rx(.08)); B.box('gri', (0, 0, 0), (.26, .16, .22))
        for x in (-.07, .07): B.cyl('gri', (x, 0, -.18), .05, .2, 14, (pi / 2, 0, 0)); B.cyl('siyah', (x, 0, .13), .035, .07, 12, (pi / 2, 0, 0))
        B.pop()
    def i_sarmal(s, it, z):
        """Gri çelik sarmal merdiven: bir tam turda 8. kata çıkar; ilk basamakların önü açık. (Boşluğun 8. kattaki korkuluğu hall'da)"""
        B, T = s.B, s.H + SLAB; rO, rI, n = SP['out'], .1, 20; hh = T / n; B.pop(); B.push(tr(SP['x'], 0, SP['z'])); B.cyl('gri', (0, (T + 1) / 2, 0), rI, T + 1, 18); B.cyl('gri', (0, T + 1.02, 0), rI + .02, .05, 18)
        ang = lambda k: SP['a0'] + 2 * pi * k / n
        for k in range(n):
            a, b, y = ang(k), ang(k + (1.1 if k < n - 1 else 1)), (k + 1) * hh; P = [(rI * cos(a), rI * sin(a))] + [(rO * cos(a + (b - a) * i / 3), rO * sin(a + (b - a) * i / 3)) for i in range(4)] + [(rI * cos(b), rI * sin(b))]; B.prism('gri', P, y - .045, y)
        M = 72; k0 = math.ceil(SP['mouth'] / (2 * pi) * M) + 1; k1 = M - k0; o = [(ang(i / M * n), i / M * T) for i in range(k0, k1 + 1)]
        for (a, y), (b, y2) in zip(o, o[1:]):
            for r_, tw in ((rO + .02, 1), (rO + .005, -1)):
                mid = V(cos((a + b) / 2), 0, sin((a + b) / 2)) * 50 * tw
                B.face('gri', [(r_ * cos(a), y - .1, r_ * sin(a)), (r_ * cos(b), y2 - .1, r_ * sin(b)), (r_ * cos(b), y2 + .3, r_ * sin(b)), (r_ * cos(a), y + .3, r_ * sin(a))], toward=mid + V(0, y, 0), smooth=True)
        B.tube('gri', [(rO * cos(a), y + 1.02, rO * sin(a)) for a, y in o], .022)
        for a, y in o[::2]: B.box('gri', (rO * cos(a), y + .66, rO * sin(a)), (.012, .74, .012))
    def i_maket(s, it, z):
        B = s.B; B.lathe('siyah', [(1.42, 0), (1.42, .1), (1.5, .12), (1.5, .74), (1.6, .78), (1.6, .84), (1.56, .84)], (0, 0, 0), 64)
        for i in range(40): t = i / 40 * 2 * pi; B.box('siyah', (1.52 * cos(t), .43, 1.52 * sin(t)), (.05, .6, .05), (0, -t, 0))
        B.push(ry(0)); B.face('img:maketzemin', [(1.56 * cos(i / 64 * 2 * pi), .84, 1.56 * sin(i / 64 * 2 * pi)) for i in range(64)], [((1.56 * cos(i / 64 * 2 * pi)) / 3.12 + .5, .5 - (1.56 * sin(i / 64 * 2 * pi)) / 3.12) for i in range(64)], toward=V(0, 99, 0)); B.pop()
        s.G.push(B.T[-1])
        for i in range(14): a, b = i / 14 * 2 * pi + .02, (i + 1) / 14 * 2 * pi - .02; s.G.lathe('cam', [(1.6, .84), (1.6, 1.4)], (0, 0, 0), 64, a0=a, a1=b)
        s.G.pop()
        for a in (.6, 2.25, 3.95, 5.4): B.push(tr(1.78 * cos(a), 0, 1.78 * sin(a)) @ ry(pi / 2 - a)); B.box('siyah', (0, .55, 0), (.3, 1.1, .1)); B.box('kirmizi', (0, 1.12, .03), (.36, .3, .05), (-.75, 0, 0)); s.L.push(B.T[-1]); s.L.quad('img:ekran', (0, 1.139, .05), .3, .22, (-.75, 0, 0)); s.L.pop(); B.pop()
        s.spot((.6, s.H - .4, .9), (.55, .8, .75), 120, 95)
    def ring_lamp(s):
        """7. kat: tavanda ışık halkası, ortadaki göbeğe gerili çubuklar"""
        B, y = s.B, s.H - .55; r = 2.7; s.L.lathe('isik', [(r, -.02), (r, .02), (r - .03, .02), (r - .03, -.02), (r, -.02)], (0, y, 0), 72); B.tube('celik', [(r * cos(i / 72 * 2 * pi), y + .04, r * sin(i / 72 * 2 * pi)) for i in range(72)], .025, closed=True); B.cyl('siyah', (0, y + .1, 0), .24, .16, 24)
        for i in range(16): t = i / 16 * 2 * pi; B.tube('celik', [(.22 * cos(t), y + .1, .22 * sin(t)), (r * cos(t), y + .04, r * sin(t))], .007, 4)
        for i in range(6): t = i / 6 * 2 * pi; B.tube('celik', [(r * cos(t), y, r * sin(t)), (r * cos(t), s.H, r * sin(t))], .006, 4)
        for i in range(12): t = i / 12 * 2 * pi; s.point((r * cos(t), y - .06, r * sin(t)), 11, (1, .88, .7), .05)
        s.lights.append(('DISK', (0, s.H - .05, 0), (0, 0, 0), 120, (1, .92, .8), 3.2))

    # ------------------------------------------------ 8. kat: seyir salonu (terasla aynı sahnede; kemerler kule modeliyle hizalı)
    def hall(s):
        B, h = s.B, plan['HALL']; mo, en = h['mouth'], h['end']; K = 14; CO = 2.95; TOP = 3.78; siva = 'siva'
        # duvar: kemer ağızları açık sütunlar (asansörün arkası düz)
        A = sorted(a % (2 * pi) for a in h['arches']); hw = mo['w'] / 2
        def q(t0, b0, t1, b1): B.face(siva, [(R * cos(t0), b0, R * sin(t0)), (R * cos(t1), b1, R * sin(t1)), (R * cos(t1), CO, R * sin(t1)), (R * cos(t0), CO, R * sin(t0))], toward=V(0, 1.7, 0), smooth=True)
        prev = A[-1] + math.asin(hw / R) - 2 * pi
        for a in A:
            pts = [(a + math.asin(x / R), y) for x, y in arc(0, 0, mo['spring'], hw, K)]; n = max(1, int((pts[0][0] - prev) / .06))
            for i in range(n): q(prev + (pts[0][0] - prev) * i / n, 0, prev + (pts[0][0] - prev) * (i + 1) / n, 0)
            for (t0, y0), (t1, y1) in zip(pts, pts[1:]): q(t0, y0, t1, y1)
            prev = pts[-1][0]
        # kemer içleri, eşik, taş söve
        for a, door in zip(h['arches'], h['doors']):
            B.push(wall(a, R)); zf = lambda x: R - math.sqrt(R * R - x * x); D = .5
            m = [(-hw, 0)] + arc(0, 0, mo['spring'], hw, K) + [(hw, 0)]; eh = en['w'] / 2; e_ = [(-eh, 0)] + arc(0, 0, en['spring'], eh, K) + [(eh, 0)]
            for i in range(len(m) - 1): B.face(siva, [(*m[i], zf(m[i][0])), (*m[i + 1], zf(m[i + 1][0])), (*e_[i + 1], -D), (*e_[i], -D)], toward=V(0, 1.1, -.2), smooth=0 < i < len(m) - 2)
            B.face('mermer', [(-hw, .002, zf(hw)), (hw, .002, zf(hw)), (eh, .002, -D), (-eh, .002, -D)], toward=V(0, 99, 0))
            for i in range(K):
                p, q2 = i / K * pi, (i + 1) / K * pi; P = [(-r_ * cos(t), mo['spring'] + r_ * sin(t)) for r_, t in ((hw, p), (hw + .13, p), (hw + .13, q2), (hw, q2))]; B.face('mermer', [(x, y, zf(x) + .03) for x, y in P], toward=V(0, 1.2, 60))
                for j in (1, 0): B.face('mermer', [(*P[1 if j else 0], zf(P[1 if j else 0][0]) + .03), (*P[2 if j else 3], zf(P[2 if j else 3][0]) + .03), (*P[2 if j else 3], zf(P[2 if j else 3][0]) - .02), (*P[1 if j else 0], zf(P[1 if j else 0][0]) - .02)], out=V(0, mo['spring'], 0)) if j else None
            for sd in (-1, 1): B.box('mermer', (sd * (hw + .065), mo['spring'] / 2, zf(hw + .065) + .005), (.13, mo['spring'], .05))
            # kanatlar: koyu yeşil-siyah doğrama; kapılarda içeri açık
            for sd in (-1, 1): B.push(tr(sd * eh, 0, -.37) @ ry((-sd) * (1.36 if door else 0))); s.leaf(-sd, eh - .012, en['spring']); B.pop()
            s.area(s.loc(a, (0, 1.15, -D + .02)), s.loc(a, (0, .7, 3)), 40, .96, 2.2, (.87, .94, 1)); B.pop()
        # plasterler, silme, kubbe
        for k in range(16):
            a = k * pi / 8 - pi / 2
            if min(abs(math.atan2(sin(a + pi / 2), cos(a + pi / 2))), 9) < .33: continue
            B.push(wall(a, R)); B.box(siva, (0, CO / 2, .02), (.46, CO, .3)); B.box('mermer', (0, .09, .03), (.52, .18, .34)); B.pop()
        B.lathe(siva, [(R, CO - .12), (R - .1, CO - .1), (R - .22, CO), (R - .22, CO + .07), (R - .02, CO + .1)], (0, 0, 0), 96, inward=True); B.lathe(siva, [(R - .22, CO + .07), (R - .02, CO + .1)], (0, 0, 0), 96, inward=False)
        dome = [((R - .02) * cos(t), CO + .1 + (TOP - CO - .1) * sin(t)) for t in [i / 12 * pi / 2 for i in range(13)]]; B.lathe('kubbe', dome, (0, 0, 0), 96, inward=True)
        s.disc('balik', 0, 9, 'yuvarlak')
        r = 1.45; B.face('img:gunes', [(r * cos(i / 64 * 2 * pi), .006, r * sin(i / 64 * 2 * pi)) for i in range(64)], [(.5 + .5 * cos(i / 64 * 2 * pi), .5 - .5 * sin(i / 64 * 2 * pi)) for i in range(64)], toward=V(0, 99, 0))
        # silme üstünde yukarı ve kemerlere vuran sıcak spotlar
        for a in h['arches']:
            t = a + pi / 16; p = V((R - .75) * cos(a), CO - .12, (R - .75) * sin(a)); s.spot(p, V((R - .02) * cos(a), 1.9, (R - .02) * sin(a)), 26, 95); s.head(p + V(0, -.02, 0), V((R - .1) * cos(a), 1.9, (R - .1) * sin(a))) if False else None
            s.point((( R - .35) * cos(t), CO + .16, (R - .35) * sin(t)), 6, (1, .8, .56), .08)
        s.lights.append(('DISK', (0, TOP - .25, 0), (0, 0, 0), 70, (1, .88, .72), 2.0)); s.point((0, 2.2, 0), 14, (1, .9, .78), .5)
        # 7. kattan gelen sarmal merdivenin boşluğu: ağzı dışında korkuluk
        r_ = SP['hole'] + .03; t0, t1 = SP['a0'], SP['a0'] + 2 * pi - SP['mouth']; c = [(r_ * cos(t0 + (t1 - t0) * i / 40), .98, r_ * sin(t0 + (t1 - t0) * i / 40)) for i in range(41)]; B.push(tr(SP['x'], 0, SP['z'])); B.tube('gri', c, .024)
        for q3 in c: B.box('gri', (q3[0], .49, q3[2]), (.013, .98, .013))
        B.lathe('gri', [(SP['hole'] - .01, -.02), (SP['hole'] - .01, .02), (SP['hole'] + .06, .02), (SP['hole'] + .06, 0)], (0, 0, 0), 48)
        B.pop(); s.core(CO); s.totem(-pi / 2 + .5, R - 1.0)
        for i in s.f['items']:
            if i['kind'] != 'sarmal': s.item(i)
    def leaf(s, sd, w, sp):
        """Kemerli kapının yarım kanadı: menteşe x=0, kanat sd yönünde uzar"""
        B, t = s.B, .055; top = lambda x: sp + math.sqrt(max(0, w * w - (w - x) ** 2)); X = [w * i / 10 for i in range(11)]
        B.box('cerceve', (sd * t / 2, sp / 2, 0), (t, sp, .05)); B.box('cerceve', (sd * (w - t / 2), (sp + w) / 2, 0), (t, sp + w - .02, .05)); B.box('cerceve', (sd * w / 2, .16, 0), (w, .3, .05)); B.box('cerceve', (sd * w / 2, sp * .62, 0), (w, .035, .035)); B.box('cerceve', (sd * w / 2, sp, 0), (w, .035, .035))
        B.tube('cerceve', [(sd * (x + .02), top(x) - .025, 0) for x in X], .028, 6); B.cyl('altin', (sd * (w - .03), 1.02, .05), .011, .16, 8); B.cyl('altin', (sd * (w - .03), 1.02, -.05), .011, .16, 8)
        s.G.push(B.T[-1]); s.G.face('cam', [(0, .3, 0)] + [(sd * x, top(x) - .02, 0) for x in X] + [(sd * w, .3, 0)]); s.G.pop()

    def build(s):
        if s.f['n'] == 8: s.hall(); return
        n = s.f['n']; s.shell(); s.core(); s.stair() if n != 7 else None; s.guard() if n >= 0 else None; s.ring_lamp() if n == 7 else s.tracks()
        s.totem(-pi / 2 + .58, R - 1.0)
        for it in s.f['items']: s.item(it)
        for a in (-pi / 2 - .5,): s.B.push(wall(a, R - .35)); s.B.cyl('kirmizi', (.1, .3, 0), .075, .46, 16); s.B.cyl('siyah', (.1, .57, 0), .03, .08, 10); s.B.pop()


# --------------------------------------------------------------------------- Blender
def aim(o, p, t):
    from mathutils import Vector
    a, b = Vector((p[0], -p[2], p[1])), Vector((t[0], -t[2], t[1])); o.location = a; o.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler()


def lamp(L):
    kind, p, t, e, c, x = L; d = bpy.data.lights.new('l', {'DISK': 'AREA'}.get(kind, kind)); d.energy = e; d.color = c; o = bpy.data.objects.new('l', d); bpy.context.scene.collection.objects.link(o)
    if kind == 'SPOT': d.spot_size = math.radians(x); d.spot_blend = .9; d.shadow_soft_size = .05; aim(o, p, t)
    elif kind == 'AREA': d.shape = 'RECTANGLE'; d.size, d.size_y = x; aim(o, p, t)
    elif kind == 'DISK': d.shape = 'DISK'; d.size = 2 * x; aim(o, p, (p[0], p[1] - 1, p[2] + 1e-4))
    else: d.shadow_soft_size = x; o.location = (p[0], -p[2], p[1])


def yansima(n, sc, lit):
    """Parlak zemin ve metallerin yansıttığı oda: ortadan 128 × 64 eşdikdörtgen görüntü (resimler düz renkli; bulanık yansımada yeter)"""
    for l in sc.objects:
        if l.type == 'LIGHT': l.visible_camera = False
    if lit:
        lit.hide_render = False
        for m in lit.data.materials: b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value = 3 if m.name == 'isik' else .6
    c = bpy.data.cameras.new('c'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; o = bpy.data.objects.new('c', c); o.location = (.2, -.6, 1.5); o.rotation_euler = (pi / 2, 0, 0); sc.collection.objects.link(o); sc.camera = o
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 128, 64, 100; sc.cycles.samples = 96; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.filepath = f'{OUT}/kat-{n}-yans.exr'; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(sc.render.filepath); a = np.empty(128 * 64 * 4, np.float32); im.pixels.foreach_get(a); np.save(f'{OUT}/kat-{n}-yans.npy', a.reshape(64, 128, 4)[::-1, :, :3]); bpy.data.images.remove(im); bpy.data.objects.remove(o)
    if lit:
        for m in lit.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0


def run(f):
    global R, WR
    n = f['n']; print('KAT', n, flush=True); R = plan['HALL']['R'] if n == 8 else plan['R']; WR = R - .55; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; F = Floor(f); F.build()
    room, cam, lit = mesh('kat', F.B), mesh('cam', F.G), mesh('parlak', F.L)
    for o in (cam, lit):
        if o: o.hide_render = True
    for L in F.lights: lamp(L)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .94, .87, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .1
    room.data.uv_layers.new(name='isik'); room.data.uv_layers['isik'].active = True; bpy.context.view_layer.objects.active = room; room.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=1.5 / SIZE, area_weight=0, correct_aspect=False, scale_to_bounds=False, rotate_method='AXIS_ALIGNED'); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('isik', SIZE, SIZE, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
    for m in room.data.materials: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t; t.select = True
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 5; sc.cycles.use_adaptive_sampling = False; sc.cycles.sample_clamp_indirect = 4
    sc.render.bake.margin = max(2, SIZE // 400); sc.render.bake.use_pass_color = False; sc.render.bake.use_pass_direct = True; sc.render.bake.use_pass_indirect = True
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True)
    px = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(SIZE, SIZE, 4)[::-1, :, :3]; np.save(f'{OUT}/kat-{n}-ham.npy', px.astype(np.float16)); print('  ışık ort', px[px.sum(-1) > 0].mean(0), 'p99', np.percentile(px, 99))
    for m in room.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes.active)
    yansima(n, sc, lit)
    for o in (cam, lit):
        if o: o.hide_render = False
    for o in list(sc.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
    print('  üçgen', sum(len(p.vertices) - 2 for p in room.data.polygons), 'malzeme', len(room.data.materials))
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/kat-{n}.glb', export_format='GLB', export_yup=True, export_materials='EXPORT', export_normals=True, export_texcoords=True, export_lights=False)


os.makedirs(OUT, exist_ok=True)
for f in plan['FLOORS']:
    if ONLY is None or f['n'] in ONLY: run(f)
