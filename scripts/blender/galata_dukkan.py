#!/usr/bin/env python3
"""Galata meydanının dükkân parçaları: 20 tür iç mekân (ışığı hesaplanmış) ve ortak cephe parçaları.
Çıktı: ic-<tur>.glb + ic-<tur>.webp'nin hamı (ic-<tur>.png) · cephe.glb (klasik, modern, acik, kemer, tente, masa, saksi, pano, stand)
Yerel eksen: x cepheye bakınca sağa, y yukarı, +z sokağa; z = 0 bina yüzü. Açıklık 3,9 × 3,2 m, iç derinlik 2,4 m.
Çalıştırma: python scripts/blender/galata_dukkan.py CIKTI [tur,tur…|cephe] [boyut=768] [örnek=96]      Tasarımlar temsilîdir."""
import bpy, math, os, random, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from galata_yapi import Builder, V, material, mesh, rx, ry, rz, tr, TILE
OUT = sys.argv[1]; SEC = sys.argv[2].split(',') if len(sys.argv) > 2 else None; SIZE = int(sys.argv[3]) if len(sys.argv) > 3 else 768; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 96
DOKU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/galata-kulesi/katlar'); pi, sin, cos = math.pi, math.sin, math.cos
W, H, D = 1.95, 3.18, 2.4; F0 = .1        # yarı genişlik, açıklık, derinlik, iç zemin kotu
KITAP = ['#7a1f24', '#1f3d6b', '#2e5d3a', '#c9a55a', '#d8cbb0', '#5b2a4a', '#8a5a2b', '#3a3a3a', '#a8b8b0']; CANLI = ['#c0392b', '#e0a92e', '#2f7fc1', '#3a9a54', '#e2762a', '#f2efe6', '#8e4fa8']


class Ic:
    def __init__(s, tur): s.B, s.L, s.G, s.r, s.li = Builder(), Builder(), Builder(), random.Random(tur), []; s.t = tur
    # ---- temel
    def oda(s, zemin='parke', duvar='#e9e0d0', arka=None, tavan='#efe9dd'):
        B = s.B; ins = V(0, 1.6, -1.2); q = lambda m, P: B.face(m, P, toward=ins)
        q(zemin, [(-W, F0, 0), (W, F0, 0), (W, F0, -D), (-W, F0, -D)]); q(tavan, [(-W, H, 0), (W, H, 0), (W, H, -D), (-W, H, -D)]); q(arka or duvar, [(-W, F0, -D), (W, F0, -D), (W, H, -D), (-W, H, -D)])
        for x in (-W, W): q(duvar, [(x, F0, 0), (x, F0, -D), (x, H, -D), (x, H, 0)])
        B.box('#8d867b', (0, F0 / 2, .06), (2 * W, F0, .16)); B.box('#6b5a48', (0, F0 + .06, -D + .015), (2 * W, .12, .03))
    def isik(s, x, z, y=H - .02, e=9, c=(1, .86, .68)): s.li.append((x, y, z, e, c)); s.L.push(tr(x, y - .012, z)); s.L.lathe('isik', [(0, 0), (.06, 0)], (0, 0, 0), 12); s.L.pop()
    def spot(s): [s.isik(x, z, e=8) for x in (-1.3, 0, 1.3) for z in (-.7, -1.7)]
    def sarkit(s, x, z, y, kind='can', c='#2a2a2a'):
        B = s.B; B.tube('siyah', [(x, H, z), (x, y + .1, z)], .006, 4)
        if kind == 'can': B.lathe(c, [(.17, -.02), (.12, .08), (.03, .13), (0, .13)], (x, y, z), 18); B.lathe('#f3e3c0', [(.16, -.018), (.11, .075), (0, .1)], (x, y, z), 18, inward=True)
        s.L.lathe('isik', [(0, -.05), (.04, -.035), (.05, 0), (.03, .035), (0, .045)], (x, y - .01, z), 10); s.li.append((x, y - .1, z, 7, (1, .8, .55)))
    def raf(s, x, y, z, w, d=.28, mat='ahsap', t=.03): s.B.box(mat, (x, y, z), (w, t, d))
    def siseler(s, x0, x1, y, z, k=None):
        x = x0
        while x < x1: c = s.r.choice(k or ['#24361f', '#3b1420', '#1c1c1c', '#7a8a4a', '#7a3a18', '#c9c4b8']); h = s.r.uniform(.2, .27); s.B.lathe(c, [(0, 0), (.034, 0), (.034, h * .62), (.013, h * .78), (.013, h), (0, h)], (x, y, z), 9); s.B.box('#efe6d2', (x, y + h * .32, z + .032), (.045, h * .22, .006)); x += s.r.uniform(.085, .11)
    def kitaplar(s, x0, x1, y, z, d=.18):
        x = x0
        while x < x1 - .03: w, h = s.r.uniform(.022, .05), s.r.uniform(.17, .27); s.B.box(s.r.choice(KITAP), (x + w / 2, y + h / 2, z), (w - .003, h, d)); x += w
    def paket(s, x0, x1, y, z, hs=(.1, .24), renk=CANLI):
        x = x0
        while x < x1 - .06: w, h = s.r.uniform(.07, .14), s.r.uniform(*hs); s.B.box(s.r.choice(renk), (x + w / 2, y + h / 2, z), (w - .008, h, .14)); x += w
    def tabure(s, x, z, c='#5a3a22', h=.72): s.B.cyl(c, (x, F0 + h, z), .17, .045, 16); [s.B.tube('celik', [(x + .1 * cos(a), F0 + h, z + .1 * sin(a)), (x + .17 * cos(a), F0, z + .17 * sin(a))], .011, 5) for a in (0.8, 2.4, 3.9, 5.5)]
    def masa(s, x, z, c='#d9c7a4', ortu=None):
        B = s.B; B.cyl('celik', (x, F0 + .36, z), .025, .72, 8); B.cyl('celik', (x, F0 + .01, z), .2, .02, 16); B.cyl(ortu or c, (x, F0 + .74, z), .36, .03, 24)
        if ortu: B.lathe(ortu, [(.40, -.24), (.37, -.1), (.36, 0)], (x, F0 + .74, z), 20)
        s.B.lathe('beyaz', [(0, 0), (.035, 0), (.045, .06), (.04, .06), (.03, .01), (0, .01)], (x - .12, F0 + .756, z + .08), 10); s.B.lathe('beyaz', [(0, 0), (.035, 0), (.045, .06), (.04, .06), (.03, .01), (0, .01)], (x + .14, F0 + .756, z - .06), 10); s.sandalye(x - .56, z, pi / 2); s.sandalye(x + .56, z, -pi / 2)
    def sandalye(s, x, z, r=0, c='#6b4426'):
        B = s.B; B.push(tr(x, F0, z) @ ry(r)); B.cyl(c, (0, .45, 0), .19, .03, 16); [B.tube(c, [(sx * .14, .44, sz * .14), (sx * .18, 0, sz * .18)], .013, 5) for sx in (-1, 1) for sz in (-1, 1)]; B.tube(c, [(-.17, .45, -.13), (-.17, .75, -.2), (-.1, .9, -.22), (.1, .9, -.22), (.17, .75, -.2), (.17, .45, -.13)], .014, 6); B.tube(c, [(-.09, .46, -.15), (-.08, .72, -.21), (0, .82, -.22), (.08, .72, -.21), (.09, .46, -.15)], .009, 5); B.pop()
    def tezgah(s, x, w, z=-1.25, h=1.0, on='#6b4a32', ust='mermer', d=.55, cit=True):
        B = s.B; B.box(on, (x, F0 + h / 2, z), (w, h, d)); B.box(ust, (x, F0 + h + .02, z), (w + .06, .04, d + .06)); B.box('#2a2420', (x, F0 + .05, z + .01), (w, .1, d))
        if cit: [B.box(on, (x - w / 2 + (i + .5) * w / max(1, round(w / .22)), F0 + h * .55, z + d / 2 + .006), (.17, h * .72, .014)) for i in range(max(1, round(w / .22)))]
    def camekan(s, x, w, z=-.8, h0=.75, h=.5, d=.5): s.B.box('#d8d2c6', (x, F0 + h0 / 2, z), (w, h0, d)); [s.B.box('krom', (x + q * w / 2, F0 + h0 + h / 2, z + p * d / 2), (.02, h, .02)) for q in (-1, 1) for p in (-1, 1)]; s.B.box('#e6e1d6', (x, F0 + h0 + h, z), (w + .02, .025, d + .02)); s.G.box('cam', (x, F0 + h0 + h / 2, z), (w, h, d), skip='tbk'); s.li.append((x, F0 + h0 + h - .05, z + .05, 3, (1, .9, .75)))
    def menu(s, x, y, w=1.0, h=.62, z=-D + .03, c='#23282a'):
        s.B.box('#6b4a32', (x, y, z), (w + .06, h + .06, .03)); s.B.box(c, (x, y, z + .012), (w, h, .02)); s.B.box('#f1e6c8', (x, y + h * .36, z + .025), (w * .4, .035, .004))
        for k in range(int(h / .075) - 2): L = w * s.r.uniform(.3, .55); s.B.box('#d8d0bc', (x - w * .45 + L / 2, y + h * .2 - k * .075, z + .025), (L, .016, .004)); s.B.box('#d8d0bc', (x + w * .38, y + h * .2 - k * .075, z + .025), (w * .1, .016, .004))
    def cerceve(s, x, y, w, h, z=-D + .02, r=0, c=None):
        B = s.B; B.push(tr(x, y, z) @ ry(r)); B.box(s.r.choice(['#2a2420', '#c9a55a', '#e8e2d6', '#5a3a22']), (0, 0, 0), (w + .07, h + .07, .035)); B.box('#f3eee2', (0, 0, .012), (w, h, .02)); P = c or s.r.choice([['#b8593a', '#e3b867', '#2f4f63'], ['#3f6f8a', '#d9e2e0', '#c97b52'], ['#54704a', '#d8c07a', '#8a3b2a'], ['#2c3e64', '#d4a35c', '#a8494a']])
        B.box(P[0], (0, -h * .18, .024), (w * .8, h * .42, .004)); B.box(P[1], (0, h * .17, .024), (w * .8, h * .3, .004)); B.cyl(P[2], (w * .14, h * .1, .027), min(w, h) * .13, .004, 18, (pi / 2, 0, 0)); B.box(P[2], (-w * .2, -h * .06, .027), (w * .1, h * .34, .004)); B.pop()
    def manken(s, x, z, c, etek=True, bas=True):
        B = s.B; B.cyl('krom', (x, F0 + .02, z), .17, .03, 16); B.cyl('krom', (x, F0 + .42, z), .012, .8, 6); T = '#d9c7ae'; B.lathe(T, [(.05, 1.42), (.045, 1.52)] if not bas else [(.045, 1.42), (.045, 1.5), (.075, 1.56), (.085, 1.65), (.06, 1.75), (0, 1.77)], (x, F0, z), 14)
        B.lathe(c, ([(.27, .62), (.17, .98)] if etek else [(.16, .62), (.16, .98)]) + [(.125, 1.1), (.165, 1.28), (.19, 1.38), (.06, 1.45)], (x, F0, z), 18); [B.tube(c, [(x + q * .17, F0 + 1.38, z), (x + q * .23, F0 + 1.12, z + .02), (x + q * .2, F0 + .9, z + .08)], .035, 7) for q in (-1, 1)]
    def aski(s, x0, x1, y, z, L=(.62, .95), renk=None):
        s.B.tube('celik', [(x0, y, z), (x1, y, z)], .013, 6); x = x0 + .06
        while x < x1 - .04: c = s.r.choice(renk or ['#a6343a', '#25344f', '#e8d6b0', '#6b8f71', '#2a2a2a', '#c97b52', '#d8c9c0', '#7a5a86', '#4a6f8a']); h = s.r.uniform(*L); s.B.box(c, (x, y - .06 - h / 2, z), (.035, h, .4), (0, s.r.uniform(-.12, .12), 0)); s.B.tube('celik', [(x, y, z), (x, y - .06, z)], .004, 3); x += s.r.uniform(.055, .08)
    def saksi(s, x, z, h=.9): s.B.lathe('#b9774a', [(0, 0), (.11, 0), (.15, .26), (.13, .26)], (x, F0, z), 14); [s.B.lathe(s.r.choice(['#3f6a34', '#4f7d3e', '#35592c']), [(0, -.02), (.05, .06), (.03, .2), (0, .26)], (x + s.r.gauss(0, .06), F0 + .3 + s.r.random() * h * .4, z + s.r.gauss(0, .06)), 6, (s.r.gauss(0, .6), 0, s.r.gauss(0, .6))) for _ in range(16)]
    def tugla(s): s.B.quad('tugla', (0, (H + F0) / 2, -D + .006), 2 * W, H - F0, uv=(0, 0, 2 * W, H - F0))

    # ---- türler
    def kafe(s):
        s.oda('parke', '#e6dccb', '#2f4a42'); s.menu(-.75, 2.35, 1.2, .7); s.menu(.75, 2.35, 1.2, .7); s.tezgah(-.55, 2.5, -1.35, on='#7a5232'); s.raf(0, 1.72, -D + .15, 3.4); s.paket(-1.6, .2, 1.74, -D + .15, (.12, .2), ['#3b2a1e', '#c9a55a', '#e8e2d6', '#6b3a22'])
        B = s.B; B.box('krom', (-1.1, F0 + 1.22, -1.4), (.62, .36, .42)); B.box('siyah', (-1.1, F0 + 1.12, -1.17), (.5, .06, .05)); [B.cyl('krom', (-1.25 + k * .3, F0 + 1.1, -1.13), .03, .05, 10) for k in range(2)]; [s.B.lathe('beyaz', [(0, 0), (.03, 0), (.042, .055), (.036, .055), (0, .01)], (-1.35 + k * .1, F0 + 1.4, -1.4), 8) for k in range(6)]
        s.camekan(.15, 1.0, -1.3, 1.04, .34, .45)
        for y in (1.06, 1.22):
            for k in range(7): B.lathe(s.r.choice(['#c4823a', '#7a4326', '#e8c07a', '#b84a5a', '#f0e2cc']), [(0, 0), (.05, 0), (.055, .035), (0, .06)], (-.24 + k * .13, F0 + y, -1.25), 9)
            if y > 1.1: s.G.box('cam', (.15, F0 + 1.21, -1.3), (.96, .01, .4))
        s.masa(1.15, -.7); s.saksi(-1.7, -.35); [s.sarkit(x, -1.25, 2.35, c='#c98a3a') for x in (-1.1, -.3, .5)]; s.spot()
    def kafe2(s):
        s.oda('parke', '#d8cbb6', 'tugla'); s.masa(-1.05, -.75, '#caa06a'); s.masa(.9, -.85, '#caa06a'); s.masa(-.1, -1.75, '#caa06a'); s.raf(-1.1, 1.75, -D + .14, 1.2); s.kitaplar(-1.65, -.55, 1.765, -D + .14); s.raf(1.1, 2.15, -D + .14, 1.2); s.siseler(.6, 1.65, 2.165, -D + .14, ['#c98a3a', '#e8e2d6', '#6b3a22']); s.menu(1.1, 1.6, .9, .7); s.saksi(1.65, -.35); s.saksi(-1.7, -2.05); [s.sarkit(x, z, 2.1, c='#1d1d1f') for x, z in ((-1.05, -.75), (.9, -.85), (-.1, -1.75))]; s.cerceve(-1.2, 2.45, .5, .4); s.spot()
    def restoran(s):
        s.oda('parke', '#e2cfae', '#8a3f2c'); [s.masa(x, z, ortu='#f3eee2') for x, z in ((-1.0, -.72), (1.0, -.72), (0, -1.75))]; [s.cerceve(x, 1.95, .42, .5) for x in (-1.45, -.75, .75, 1.45)]; s.raf(0, 2.55, -D + .14, 3.5); s.siseler(-1.7, 1.7, 2.565, -D + .14); [s.sarkit(x, z, 2.2, c='#b87333') for x, z in ((-1, -.72), (1, -.72), (0, -1.75))]
        for x, z in ((-1, -.72), (1, -.72), (0, -1.75)): s.B.lathe('beyaz', [(0, 0), (.09, 0), (.13, .015), (.125, .018), (0, .006)], (x, F0 + .756, z + .18), 18); s.siseler(x - .03, x, F0 + .756, z - .1)
        s.spot()
    def bufe(s):
        s.oda('#c9b8a0', '#ece6da', '#b3261e'); s.menu(-.8, 2.4, 1.3, .8, c='#f3eee2'); s.menu(.8, 2.4, 1.3, .8, c='#23282a'); s.tezgah(.35, 3.0, -.62, 1.0, '#c8ccd0', 'krom', .6, False); B = s.B
        B.box('krom', (-1.35, F0 + 1.55, -1.25), (.62, 1.15, .1)); B.box('krom', (-1.35, F0 + .96, -1.0), (.66, .05, .6)); [s.L.box('#ff7a2a', (-1.35 + q * .2, F0 + 1.55, -1.19), (.07, .95, .01)) for q in (-1, 0, 1)]; s.li.append((-1.35, 1.7, -1.05, 8, (1, .45, .15))); B.cyl('krom', (-1.35, F0 + 1.55, -.92), .012, 1.25, 6)
        B.lathe('#7a3a1c', [(0, 1.08), (.1, 1.1), (.16, 1.35), (.2, 1.62), (.215, 1.85), (.17, 1.98), (0, 2.0)], (-1.35, F0, -.92), 22); [B.lathe('#a05a2c' if k % 2 else '#5e2a14', [(.118 + k * .0125, 1.15 + k * .085), (.128 + k * .0125, 1.19 + k * .085)], (-1.35, F0, -.92), 22) for k in range(9)]
        s.camekan(.45, 1.9, -.62, 1.04, .3, .5); [(B.box('krom', (-.3 + k * .3, F0 + 1.07, -.6), (.27, .05, .36)), [B.lathe(c, [(0, 0), (.035, .01), (.03, .04), (0, .05)], (-.3 + k * .3 + s.r.uniform(-.1, .1), F0 + 1.09, -.6 + s.r.uniform(-.13, .13)), 6) for _ in range(12)]) for k, c in enumerate(['#c0392b', '#4f8a3a', '#e8d9b8', '#d9822b', '#6b8f3a', '#8a2f3a'])]
        s.raf(1.0, 1.7, -D + .16, 1.7); s.siseler(.25, 1.75, 1.715, -D + .16, CANLI); s.raf(1.0, 1.35, -D + .16, 1.7); s.paket(.25, 1.75, 1.365, -D + .16); s.spot()
    def firin(s):
        s.oda('#b9a68c', '#efe3cb', '#d9b27a'); B = s.B
        for y in (1.25, 1.65, 2.05, 2.45):
            s.raf(0, y, -D + .22, 3.6, .4, 'ahsap')
            x = -1.65
            while x < 1.65: k = s.r.randrange(3); c = s.r.choice(['#c4823a', '#b0702c', '#d9a05a', '#a8642a']); (B.lathe(c, [(0, 0), (.12, .02), (.13, .06), (.08, .11), (0, .12)], (x, y + .015, -D + .22), 12) if k == 0 else B.lathe(c, [(0, -.17), (.04, -.13), (.05, 0), (.04, .13), (0, .17)], (x, y + .06, -D + .22), 9, (pi / 2, 0, .2)) if k == 1 else B.tube(c, [(x + .07 * cos(a), y + .035, -D + .22 + .07 * sin(a)) for a in [i / 10 * 2 * pi for i in range(10)]], .024, 6, closed=True)); x += s.r.uniform(.17, .25)
        s.tezgah(0, 3.3, -1.05, .8, '#8a5a34'); s.camekan(0, 3.0, -1.05, .84, .42, .5); [B.lathe(s.r.choice(['#e8c07a', '#c4823a', '#7a4326', '#f0d6c8']), [(0, 0), (.06, 0), (.07, .03), (.03, .07), (0, .07)], (-1.35 + k * .15, F0 + .86 + (k % 2) * .19, -.98 - (k % 3) * .06), 10) for k in range(19)]; s.B.box('#8a6a4a', (0, F0 + .86 + .17, -1.05), (2.95, .012, .4)); [s.sarkit(x, -1.05, 2.5, c='#e8e2d6') for x in (-1, 0, 1)]; s.spot()
    def tatli(s):
        s.oda('#cbbfae', '#f0e4d2', '#6a1f2a'); B = s.B; s.tezgah(0, 3.4, -.75, .7, '#8a1f2f', 'altin'); s.camekan(0, 3.2, -.75, .74, .5, .56)
        for j in range(2):
            for k in range(7):
                x = -1.35 + k * .45; B.cyl('altin', (x, F0 + .77 + j * .22, -.66 - j * .2), .19, .015, 24); c = ['#c98a3a', '#7f9a3e', '#d9a35a', '#a8642a'][(k + j) % 4]
                [B.box(c, (x + a * .055 - .11, F0 + .795 + j * .22, -.66 - j * .2 + b * .055 - .08), (.045, .035, .045), (0, .78, 0)) for a in range(5) for b in range(4)]
        for y in (1.55, 1.95, 2.35): s.raf(0, y, -D + .18, 3.5, .3, 'altin'); s.paket(-1.65, 1.65, y + .015, -D + .18, (.1, .26), ['#8a1f2f', '#c9a55a', '#f3e6c4', '#2f5a4a'])
        [s.sarkit(x, -.9, 2.45, c='#b87333') for x in (-1.2, 0, 1.2)]; s.spot()
    def bar(s):
        s.oda('parke', '#4a3428', '#3a2a22', '#2a211c'); s.tezgah(0, 3.2, -1.2, 1.05, '#4a2c1a', '#2a1a12')
        for y in (1.3, 1.68, 2.06, 2.44): s.raf(0, y, -D + .16, 3.4, .26, '#5a3a22'); s.siseler(-1.62, 1.62, y + .015, -D + .16); s.L.box('#ffcf8a', (0, y - .02, -D + .3), (3.3, .008, .01)); s.li.append((0, y + .1, -D + .45, 4, (1, .75, .45)))
        [s.tabure(x, -.62) for x in (-1.2, -.4, .4, 1.2)]; [s.sarkit(x, -1.1, 2.3, c='#c9a55a') for x in (-1.1, 0, 1.1)]; [s.B.lathe('#d8e2e4', [(0, 0), (.03, 0), (.004, .01), (.004, .09), (.035, .13), (.03, .19)], (x, F0 + 1.09, -1.1), 8) for x in (-.9, -.7, .5, .75)]; s.isik(0, -.4, e=6)
    def market(s):
        s.oda('#cfcac0', '#f1efe9', '#e4e8ea'); B = s.B
        for y in (.45, .85, 1.25, 1.65, 2.05): s.raf(-.55, y, -D + .2, 2.6, .34, '#e6e6e2'); s.paket(-1.8, .7, y + .015, -D + .22, (.14, .28))
        B.box('#d9dcde', (1.4, F0 + 1.05, -D + .32), (.95, 2.1, .6)); s.L.box('#eaf6ff', (1.4, F0 + 1.05, -D + .625), (.8, 1.85, .004)); [s.siseler(1.05, 1.76, F0 + .2 + k * .36, -D + .68, CANLI) for k in range(5)]; s.G.quad('cam', (1.4, F0 + 1.05, -D + .74), .85, 1.9); s.li.append((1.4, 1.3, -D + .95, 7, (.85, .95, 1)))
        for x in (-1.3, -.55): B.box('#d8d2c6', (x, F0 + .4, -.75), (.6, .8, .45)); [s.paket(x - .27, x + .27, F0 + .8 + 0, -.75 + q * .12, (.08, .16)) for q in (-1, 1)]
        s.tezgah(.95, 1.1, -1.0, .9, '#2f6a4a', '#e6e6e2', .5, False); B.box('siyah', (1.0, F0 + 1.1, -1.0), (.3, .26, .04), (.2, 0, 0)); [s.isik(x, z, e=11, c=(1, .97, .92)) for x in (-1, 1) for z in (-.6, -1.6)]
    def otel(s):
        s.oda('mermer', '#e4d3b4', '#6b4a32'); B = s.B; s.tezgah(0, 2.0, -1.55, 1.05, '#5a3a24', 'mermer'); B.cyl('altin', (.5, F0 + 1.12, -1.4), .05, .05, 14)
        for i in range(6):
            for j in range(3): B.box('#3a2618', (-.62 + i * .25, 1.75 + j * .24, -D + .03), (.2, .19, .05)); B.box('altin', (-.62 + i * .25, 1.73 + j * .24, -D + .065), (.025, .09, .01))
        B.box('#7a1f24', (0, F0 + .006, -.75), (1.3, .012, 1.4)); [B.box('altin', (q * .62, F0 + .013, -.75), (.03, .004, 1.4)) for q in (-1, 1)]
        for q in (-1, 1): B.box('#8a2f36', (q * 1.45, F0 + .26, -1.0), (.62, .32, .6)); B.box('#8a2f36', (q * 1.68, F0 + .55, -1.0), (.16, .5, .6)); [B.box('#8a2f36', (q * 1.42, F0 + .45, -1 + p * .28), (.6, .14, .1)) for p in (-1, 1)]; s.saksi(q * 1.65, -.35, 1.4); s.cerceve(q * 1.35, 2.15, .5, .62); s.B.lathe('altin', [(.05, 0), (.012, .04), (.012, .3)], (q * .85, F0 + 1.09, -1.5), 10); s.L.lathe('#ffe2a8', [(.1, .3), (.06, .45)], (q * .85, F0 + 1.09, -1.5), 14); s.li.append((q * .85, 1.7, -1.3, 5, (1, .8, .5)))
        B.tube('altin', [(.26 * cos(a), 2.72, -.9 + .26 * sin(a)) for a in [i / 16 * 2 * pi for i in range(16)]], .012, 5, closed=True); B.tube('altin', [(0, H, -.9), (0, 2.72, -.9)], .01, 4); [s.L.lathe('isik', [(0, 0), (.02, .02), (0, .06)], (.26 * cos(a), 2.74, -.9 + .26 * sin(a)), 6) for a in [i / 8 * 2 * pi for i in range(8)]]; s.li.append((0, 2.6, -.9, 14, (1, .85, .62))); s.spot()
    def butik(s):
        s.oda('parke', '#f1ece3', '#d9cbb8'); s.aski(-1.8, -.35, 1.75, -D + .3); s.aski(.35, 1.8, 1.75, -D + .3); [s.raf(x, 2.05, -D + .2, 1.45, .32) for x in (-1.07, 1.07)]; [s.B.box(s.r.choice(['#c97b52', '#e8d6b0', '#4a6f8a', '#7a1f24']), (x + k * .26, 2.1 + j * .045, -D + .2), (.22, .04, .28)) for x in (-1.6, .5) for k in range(5) for j in range(s.r.randrange(2, 5))]
        s.manken(-1.25, -.55, '#7a1f24'); s.manken(-.62, -.72, '#d9b48a'); s.manken(1.3, -.55, '#25344f', False); s.B.box('#f3efe6', (.35, F0 + .38, -.95), (.7, .76, .5)); [s.B.box(s.r.choice(['#c97b52', '#2a2a2a', '#d8c9c0']), (.15 + k * .22, F0 + .84, -.95), (.18, .16, .1)) for k in range(3)]; s.B.box('#c3ccd0', (0, 1.35, -D + .03), (.55, 1.9, .03)); s.cerceve(0, 2.75, .4, .2); s.spot()
    def dokuma(s):
        s.oda('parke', '#e4d6bf', '#a88a64'); B = s.B; P = [['#8e2b25', '#e0b050', '#22395a'], ['#2d4a3e', '#e8dcc0', '#a8452f'], ['#22395a', '#c96a3a', '#efe3c8'], ['#6a2436', '#d9a441', '#efe3c8']]
        for k, x in enumerate((-1.35, -.45, .45, 1.35)):
            c = P[k]; B.box(c[0], (x, 1.75, -D + .06), (.78, 1.9, .03))
            for j in range(9): B.box(c[1 + j % 2], (x, .95 + j * .2, -D + .078), (.7, .05, .006)); [B.box(c[2 - j % 2], (x - .28 + i * .14, 1.05 + j * .2, -D + .08), (.07, .07, .006), (0, 0, .78)) for i in range(5)] if j < 8 else None
        for x in (-1.45, -.75, .75, 1.45): [B.box(s.r.choice(sum(P, [])), (x, F0 + .04 + j * .062, -1.2), (.58 - .03 * (j % 2), .055, .5)) for j in range(s.r.randrange(8, 15))]
        for k in range(7): c = s.r.choice(sum(P, [])); B.cyl(c, (-1.75 + k * .1, F0 + .55, -.45 + (k % 2) * .1), .048, 1.1, 12, (0, 0, .03))
        s.tezgah(0, .9, -.8, .8, '#7a5232'); [B.box(s.r.choice(sum(P, [])), (-.25 + k * .25, F0 + .9, -.8), (.2, .12, .3)) for k in range(3)]; s.spot()
    def taki(s):
        s.oda('#3a3230', '#2c2726', '#4a1f2c', '#221d1c'); B = s.B; [s.camekan(x, 1.1, -.75, .85, .35, .5) for x in (-1.2, 0, 1.2)]
        for x in (-1.2, 0, 1.2): B.box('#1d1a1c', (x, F0 + .87, -.75), (1.05, .03, .46)); [B.lathe('altin', [(.02, 0), (.026, .006), (.02, .012)], (x + s.r.uniform(-.45, .45), F0 + .89, -.75 + s.r.uniform(-.18, .18)), 10) for _ in range(16)]; [B.lathe('#efe7da', [(.05, 0), (.03, .05), (.06, .12), (.075, .18), (.025, .24), (.025, .27), (0, .275)], (x + q * .3, F0 + .885, -.82), 12) for q in (-1, 0, 1)]; [B.tube('altin', [(x + q * .3 + .055 * cos(a), F0 + 1.05 + .03 * sin(a) - .02, -.765 + .012 * abs(cos(a))) for a in [pi + i / 8 * pi for i in range(9)]], .004, 4) for q in (-1, 0, 1)]
        for y in (1.55, 2.0): s.raf(0, y, -D + .16, 3.4, .26, '#1d1a1c'); s.L.box('#ffe2b0', (0, y - .02, -D + .3), (3.3, .008, .01)); s.li.append((0, y + .2, -D + .4, 5, (1, .85, .6))); [B.lathe(s.r.choice(['#efe7da', '#6a2436', '#22395a']), [(.06, 0), (.04, .05), (.075, .16), (.02, .26), (0, .27)], (-1.55 + k * .39, y + .015, -D + .16), 12) for k in range(9)]
        s.spot()
    def hediyelik(s):
        s.oda('parke', '#e8dcc4', '#2c5a78'); B = s.B
        for y in (.95, 1.35, 1.75, 2.15):
            s.raf(0, y, -D + .18, 3.6, .3); x = -1.7
            while x < 1.7:
                k = s.r.randrange(4); z = -D + .2
                if k == 0: B.push(tr(x, y + .13, z) @ rx(-.2)); [B.cyl(c, (0, 0, .004 * i), r_, .012, 18, (pi / 2, 0, 0)) for i, (c, r_) in enumerate((('#f4f1ea', .11), ('#1d4fa0', .085), ('#f4f1ea', .06), ('#c0392b', .03)))]; B.pop()
                elif k == 1: B.lathe('#d9c7a4', [(0, 0), (.045, 0), (.045, .17), (.055, .18), (.055, .21), (.045, .215), (0, .34)], (x, y + .015, z), 12)
                elif k == 2: B.lathe(s.r.choice(['turkuaz', '#1d4fa0', '#c0392b']), [(0, 0), (.05, 0), (.075, .08), (.03, .17), (.04, .2)], (x, y + .015, z), 14)
                else: s.paket(x - .07, x + .09, y + .015, z)
                x += .24
        for k in range(16): x, y = -1.7 + k * .227, 2.55 + .12 * sin(k * 1.7); B.tube('siyah', [(x, H, -.9), (x, y, -.9)], .003, 3); [B.cyl(c, (x, y - .05, -.9 + .006 * i), r_, .014, 16, (pi / 2, 0, 0)) for i, (c, r_) in enumerate((('#1746a0', .065), ('#f4f1ea', .042), ('#6fb7e0', .028), ('#111111', .013)))]
        for x in (-1.15, 1.15): B.box('#7a5232', (x, F0 + .35, -.8), (1.1, .7, .5)); [B.box(s.r.choice(CANLI), (x - .45 + i * .13, F0 + .72, -.96 + j * .11), (.1, .025, .08)) for i in range(8) for j in range(4)]
        s.spot()
    def galeri(s):
        s.oda('#cfc8bc', '#f4f1ea', '#f4f1ea', '#f7f5f0'); [s.cerceve(x, y, w, h) for x, y, w, h in ((-1.3, 1.75, .8, 1.0), (-.25, 1.85, .7, .9), (.6, 1.75, .55, .75), (1.4, 1.8, .7, .95))]; [s.cerceve(q * (W - .02), 1.75, .8, .7, -1.2, -q * pi / 2) for q in (-1, 1)]
        for x, k in ((-.85, 0), (.95, 1)): s.B.box('#efece4', (x, F0 + .5, -.95), (.36, 1.0, .36)); (s.B.lathe('#3a3a3c', [(0, 0), (.06, 0), (.03, .1), (.12, .25), (.05, .42), (.09, .55), (0, .62)], (x, F0 + 1.0, -.95), 18) if k else s.B.tube('#b87333', [(x + .13 * cos(a) , F0 + 1.24 + .16 * sin(a), -.95 + .08 * sin(2 * a)) for a in [i / 24 * 2 * pi for i in range(24)]], .03, 8, closed=True))
        s.B.box('beyaz', (0, H - .04, -1.1), (3.5, .03, .04)); [s.isik(x, -1.1, H - .08, 10, (1, .95, .88)) for x in (-1.4, -.7, 0, .7, 1.4)]
    def gitar(s, x, y, z, c, k=0):
        B = s.B; B.push(tr(x, y, z))
        if k: B.lathe(c, [(0, -.3), (.09, -.27), (.16, -.12), (.15, .02), (.06, .14), (0, .16)], (0, 0, 0), 16); B.cyl('#e0c08a', (0, -.1, .1), .125, .02, 20, (pi / 2, 0, 0)); B.box('#3a2516', (0, .28, .05), (.035, .4, .03)); B.box('#3a2516', (0, .47, -.02), (.05, .03, .16), (.5, 0, 0))
        else: B.prism(c, [(.17 * (1 if abs(a) else 1) * cos(t) * (1 - .22 * (1 if -.4 < sin(t) - .35 < .45 else 0)), .23 * sin(t)) for a, t in [(i, i / 26 * 2 * pi) for i in range(26)]], -.04, .04) if False else [B.cyl(c, (0, -.13, 0), .17, .08, 22, (pi / 2, 0, 0)), B.cyl(c, (0, .06, 0), .125, .08, 20, (pi / 2, 0, 0)), B.cyl('#1a1310', (0, -.04, .042), .045, .004, 16, (pi / 2, 0, 0)), B.box('#3a2516', (0, .32, .035), (.045, .44, .025)), B.box('#2a1a10', (0, .59, .03), (.075, .13, .02)), B.box('#2a1a10', (0, -.18, .045), (.11, .02, .015)), [B.box('#d8d4c8', (q * .008, .1, .052), (.002, .72, .002)) for q in (-2, -1, 0, 1, 2)]]
        B.pop()
    def muzik(s):
        s.oda('parke', '#e0cba4', '#8a5a34'); C = ['#c4872f', '#8a2f1f', '#d9a441', '#5a2f1a', '#1d1d1f', '#b5652a']
        for j, y in enumerate((1.5, 2.45)): [s.gitar(-1.6 + i * .46, y, -D + .1, C[(i + j * 2) % 6], (i + j) % 3 == 1) for i in range(8)]
        for q in (-1, 1): [(s.B.push(tr(q * (W - .1), 1.9, -.6 - i * .55) @ ry(-q * pi / 2)), s.gitar(0, 0, 0, C[(i + 3) % 6], i % 2), s.B.pop()) for i in range(3)]
        B = s.B
        for x, z, c in ((-1.3, -.7, '#b3261e'), (-.8, -.95, '#e8d9b8'), (1.25, -.75, '#2f5a4a')): B.lathe('#c9a55a', [(.13, 0), (.13, .02), (.07, .2), (.08, .3)], (x, F0, z), 16); B.lathe(c, [(.08, .3), (.17, .5), (.17, .56)], (x, F0, z), 18); B.cyl('#efe7d6', (x, F0 + .565, z), .165, .012, 18)
        B.box('#2a1a12', (.25, F0 + .42, -1.55), (1.3, .84, .45)); B.box('#f4f1ea', (.25, F0 + .72, -1.28), (1.15, .03, .16)); [B.box('siyah', (-.27 + k * .066, F0 + .74, -1.31), (.03, .02, .1)) for k in range(16) if k % 7 not in (2, 6)]; s.tabure(.25, -.85, '#1d1d1f', .5); s.spot()
    def kitap(s):
        s.oda('parke', '#d8c8a8', '#4a3322'); B = s.B; [B.box('#5a3a24', (x, (H + F0) / 2, -D + .17), (.05, H - F0, .32)) for x in (-1.9, -.95, 0, .95, 1.9)]
        for y in (.2, .58, .96, 1.34, 1.72, 2.1, 2.48, 2.86): s.raf(0, y, -D + .17, 3.8, .3, '#5a3a24'); [s.kitaplar(x + .04, x + .91, y + .015, -D + .19) for x in (-1.9, -.95, 0, .95)] if y < 2.7 else None
        for x in (-1.0, .9): B.box('#7a5232', (x, F0 + .36, -.85), (1.2, .72, .6)); [B.box(s.r.choice(KITAP), (x - .5 + i * .2, F0 + .74 + j * .03, -.98 + k * .22), (.15, .028, .2), (0, s.r.uniform(-.2, .2), 0)) for i in range(6) for k in range(2) for j in range(s.r.randrange(1, 5))]
        [B.tube('ahsap', [(-.1 + q * .2, F0, -1.4), (-.1 + q * .2, 2.6, -D + .4)], .02, 6) for q in (0, 1)]; [B.tube('ahsap', [(-.1, F0 + .3 + k * .32, -1.4 - k * .078), (.1, F0 + .3 + k * .32, -1.4 - k * .078)], .014, 5) for k in range(7)]; [s.sarkit(x, -.9, 2.4, c='#2f5a4a') for x in (-1, .9)]; s.spot()
    def antika(s):
        s.oda('parke', '#c9b48e', '#5a4632'); B = s.B; B.box('#5b3a22', (-1.3, F0 + .4, -1.9), (1.0, .8, .5)); [B.box('altin', (-1.55 + i * .5, F0 + .3 + j * .28, -1.64), (.1, .02, .02)) for i in range(2) for j in range(2)]
        B.box('#6b4426', (-1.35, F0 + .92, -1.85), (.36, .2, .36)); B.lathe('altin', [(.02, 0), (.05, .12), (.12, .24), (.24, .33)], (-1.2, F0 + 1.1, -1.8), 20, (.75, 0, -.35)); B.lathe('#8a6a2a', [(.02, 0), (.05, .12), (.12, .24), (.24, .33)], (-1.2, F0 + 1.1, -1.8), 20, (.75, 0, -.35), inward=True)
        B.box('#4a2f1d', (1.55, F0 + 1.0, -2.1), (.42, 2.0, .3)); B.cyl('#f1ead8', (1.55, F0 + 1.7, -1.94), .15, .02, 22, (pi / 2, 0, 0)); B.box('siyah', (1.55, F0 + 1.75, -1.925), (.012, .1, .005)); B.box('siyah', (1.59, F0 + 1.7, -1.925), (.08, .012, .005)); B.cyl('altin', (1.55, F0 + .8, -1.93), .06, .015, 16, (pi / 2, 0, 0)); B.box('#2a1a10', (1.55, F0 + .95, -1.945), (.26, .8, .01))
        s.sandalye(.45, -1.0, .5, '#7a4a28'); s.sandalye(-.35, -.8, -.4, '#5a3420'); B.tube('altin', [(.35 * cos(a) * .8, 2.05 + .45 * sin(a), -D + .04) for a in [i / 26 * 2 * pi for i in range(26)]], .03, 6, closed=True); B.face('#b9c4c6', [(.35 * cos(a) * .8, 2.05 + .45 * sin(a), -D + .035) for a in [i / 26 * 2 * pi for i in range(26)]], toward=V(0, 2, 9)); [s.cerceve(x, y, .34, .42) for x, y in ((-.8, 2.2), (.8, 2.25), (.75, 1.6))]
        [B.lathe('#b87333', [(0, 0), (.09, 0), (.12, .08), (.06, .2), (.07, .24)], (x, F0 + y, z), 16) for x, y, z in ((1.0, 0, -.7), (1.3, 0, -.95), (-1.0, .8, -1.85), (.85, 0, -1.6))]; B.box('#7a5a3a', (-1.45, F0 + .22, -.65), (.7, .44, .42)); [B.box('#c9a55a', (-1.45 + q * .25, F0 + .22, -.435), (.05, .44, .01)) for q in (-1, 1)]; s.saksi(1.7, -.35); s.sarkit(0, -1.2, 2.35, c='#8a3b2a'); s.spot()
    def bakim(s):
        s.oda('#d8d4cc', '#f3efe8', '#e2d2c6'); B = s.B
        for x in (-1.25, 0, 1.25):
            B.box('#2a2422', (x, 1.75, -D + .03), (.84, 1.24, .03)); B.box('#c6d2d6', (x, 1.75, -D + .05), (.76, 1.16, .012)); s.L.box('#fff3dc', (x, 2.42, -D + .07), (.7, .04, .04)); s.li.append((x, 2.3, -D + .3, 6, (1, .93, .82))); B.box('mermer', (x, F0 + .86, -D + .2), (.95, .04, .36)); s.siseler(x - .36, x + .36, F0 + .88, -D + .16, ['#e8c0c0', '#f4f1ea', '#a8c4b8', '#3a3a3c', '#c9a55a'])
            B.cyl('krom', (x, F0 + .02, -1.15), .24, .03, 22); B.cyl('krom', (x, F0 + .24, -1.15), .035, .44, 10); B.box('#2a2422', (x, F0 + .5, -1.15), (.52, .13, .5)); B.box('#2a2422', (x, F0 + .84, -.92), (.48, .6, .1), (.14, 0, 0)); [B.box('#2a2422', (x + q * .28, F0 + .68, -1.15), (.06, .05, .4)) for q in (-1, 1)]
        s.saksi(-1.7, -.35); [s.isik(x, -.8, e=9, c=(1, .95, .88)) for x in (-1.2, 0, 1.2)]
    def lamba(s):
        s.oda('parke', '#4a3a30', '#33291f', '#2a221c'); B = s.B; C = ['#ff9f43', '#e84a6f', '#1fb58f', '#f7c948', '#2f8fe0', '#d9432f', '#9a5fd0']; r = s.r
        for k in range(26):
            x, z, y = -1.7 + (k % 9) * .425, -.5 - (k // 9) * .7, r.uniform(1.75, 2.75); R = r.uniform(.09, .16); B.tube('altin', [(x, H, z), (x, y + R, z)], .005, 4); c = C[k % 7]
            for j in range(6):
                for i in range(12): t0, t1, a0, a1 = -pi / 2 + j / 6 * pi, -pi / 2 + (j + 1) / 6 * pi, i / 12 * 2 * pi, (i + 1) / 12 * 2 * pi; p = lambda t, a: (x + R * cos(t) * cos(a), y + R * 1.12 * sin(t), z + R * cos(t) * sin(a)); s.L.face(c if (i + j) % 2 else r.choice(['#ffe9b0', C[(k + 3) % 7]]), [p(t0, a0), p(t0, a1), p(t1, a1), p(t1, a0)], out=V(x, y, z))
            B.lathe('altin', [(.03, R * 1.1), (.05, R * 1.05), (0, R * 1.3)], (x, y, z), 10); s.li.append((x, y - R - .05, z, 1.6, tuple(int(c[q:q + 2], 16) / 255 for q in (1, 3, 5))))
        for y in (.75, 1.15): s.raf(0, y, -D + .2, 3.5, .34, '#5a3a24'); [B.lathe('altin', [(0, 0), (.06, 0), (.02, .03), (.02, .1)], (-1.5 + k * .38, y + .015, -D + .2), 10) for k in range(9)]; [s.L.lathe(C[(k + int(y * 3)) % 7], [(.04, .1), (.08, .16), (.06, .24), (.02, .27)], (-1.5 + k * .38, y + .015, -D + .2), 12) for k in range(9)]
        s.li.append((0, 2.9, -1, 8, (1, .85, .65)))
    def vitrin(s):
        s.oda('#c9ccd0', '#f2f4f5', '#dfe5e8', '#f7f8f8'); B = s.B
        for y in (1.0, 1.4, 1.8, 2.2): s.raf(0, y, -D + .16, 3.5, .26, '#ffffff'); s.L.box('#f2f8ff', (0, y - .02, -D + .3), (3.4, .008, .01)); s.li.append((0, y + .15, -D + .45, 4, (.92, .97, 1))); [(B.box('#17191c', (-1.6 + k * .21, y + .1, -D + .16), (.09, .17, .012), (-.15, 0, 0)), B.box(s.r.choice(['#4a90d9', '#e2574c', '#f0b429', '#3aa676', '#8a63c9']), (-1.6 + k * .21, y + .1, -D + .168), (.078, .15, .006), (-.15, 0, 0))) if (k + int(y * 5)) % 3 else [B.tube(s.r.choice(['#1d1d1f', '#8a5a2b', '#a3161f']), [(-1.6 + k * .21 + q * .035 + .028 * cos(a), y + .06 + .026 * sin(a), -D + .2) for a in [i / 10 * 2 * pi for i in range(10)]], .005, 4, closed=True) for q in (-1, 1)] for k in range(17)]
        [s.camekan(x, 1.3, -.85, .85, .28, .5) for x in (-.95, .95)]; [s.paket(x - .55, x + .55, F0 + .87, -.85, (.04, .12)) for x in (-.95, .95)]; [s.isik(x, z, e=10, c=(.96, .98, 1)) for x in (-1, 1) for z in (-.6, -1.5)]


TURLER = ['kafe', 'kafe2', 'restoran', 'bufe', 'firin', 'tatli', 'bar', 'market', 'otel', 'butik', 'dokuma', 'taki', 'hediyelik', 'galeri', 'muzik', 'kitap', 'antika', 'bakim', 'lamba', 'vitrin']


def cephe():
    """Ortak dış parçalar. 'boya' malzemesi oyunda dükkâna göre renklenir."""
    P = {}
    def yeni(n): P[n] = Builder(); return P[n]
    def tabela(B, d=.16): B.box('boya', (0, 3.6, d / 2 - .02), (4.16, .8, d + .04)); B.box('boya', (0, 4.02, .13), (4.3, .07, .34)); B.box('boya', (0, 3.2, .12), (4.2, .06, .26))
    # klasik: ahşap doğrama, girintili orta kapı, altta panel, üstte küçük camlar
    B = yeni('klasik'); tabela(B)
    for q in (-1, 1): B.box('boya', (q * 2.0, 1.6, .06), (.2, 3.2, .2)); B.box('boya', (q * 2.0, .16, .08), (.26, .32, .26)); B.box('boya', (q * 2.0, 3.08, .1), (.27, .14, .28)); [B.box('boya', (q * 2.0 + k * .055, 1.7, .165), (.018, 2.5, .016)) for k in (-1, 0, 1)]
    for q in (-1, 1):
        x0, x1 = .55, 1.9; xm = q * (x0 + x1) / 2; B.box('boya', (xm, .32, 0), (x1 - x0, .64, .14)); B.box('boya', (xm, .33, .078), (x1 - x0 - .22, .38, .02)); B.box('boya', (xm, .345, .092), (x1 - x0 - .34, .27, .014)); B.box('mermer', (xm, .66, .03), (x1 - x0 + .04, .05, .22)); B.box('boya', (xm, 2.45, 0), (x1 - x0, .07, .09)); B.box('boya', (xm, 3.12, 0), (x1 - x0, .12, .1)); [B.box('boya', (q * x, 1.9, 0), (.07, 2.5, .09)) for x in (x0 + .03, x1 - .03)]; [B.box('boya', (q * (x0 + (x1 - x0) * k / 3), 2.78, 0), (.035, .62, .05)) for k in (1, 2)]
        B.quad('cam', (xm, 1.9, .0), x1 - x0, 2.44); B.face('boya', [(q * x0, .1, 0), (q * x0, .1, -.5), (q * x0, .66, -.5), (q * x0, .66, 0)], toward=V(0, .4, 0)); B.face('cam', [(q * x0, .66, 0), (q * x0, .66, -.5), (q * x0, 3.1, -.5), (q * x0, 3.1, 0)], toward=V(0, 1.6, 0)); B.box('boya', (q * x0, 1.6, -.5), (.07, 3.1, .07))
    B.box('mermer', (0, .07, -.2), (1.1, .1, .75)); B.box('boya', (0, 2.42, -.5), (1.05, .07, .07)); B.box('boya', (0, 3.12, -.5), (1.05, .1, .07)); B.quad('cam', (0, 2.78, -.5), 1.0, .64); B.push(tr(-.5, 0, -.5) @ ry(0)); [B.box('boya', (x, 1.24, 0), (.11, 2.28, .055)) for x in (.055, .945)]; [B.box('boya', (.5, y, 0), (1.0, h, .055)) for y, h in ((.36, .5), (1.02, .09), (2.33, .1))]; B.box('altin', (.5, .3, .032), (.8, .22, .006)); B.quad('cam', (.5, 1.65, 0), .8, 1.25); B.quad('cam', (.5, .81, 0), .8, .34); B.tube('altin', [(.9, 1.0, .03), (.9, 1.0, .08), (.9, 1.3, .08), (.9, 1.3, .03)], .012, 6); B.pop()
    # modern: ince çelik, boydan cam, yanda kapı
    B = yeni('modern'); tabela(B, .1)
    for x in (-1.93, -.75, .43, 1.45 + .48): B.box('#26282b', (x, 1.6, 0), (.06, 3.2, .1))
    B.box('#26282b', (0, 3.16, 0), (3.9, .08, .1)); B.box('#26282b', (-.75, .16, 0), (2.4, .12, .1)); B.box('#26282b', (1.18, 2.35, 0), (1.5, .06, .1)); B.box('mermer', (0, .05, .02), (3.95, .1, .2)); B.quad('cam', (-1.34, 1.68, 0), 1.12, 2.9); B.quad('cam', (-.16, 1.68, 0), 1.12, 2.9); B.quad('cam', (1.18, 2.76, 0), 1.44, .74); B.quad('cam', (1.18, 1.2, 0), 1.44, 2.2); [B.box('#26282b', (x, 1.2, 0), (.05, 2.2, .06)) for x in (.5, 1.18, 1.86)]; B.box('#26282b', (1.18, .14, 0), (1.4, .08, .06)); [B.tube('krom', [(1.18 + q * .09, .85, .03), (1.18 + q * .09, .85, .08), (1.18 + q * .09, 1.65, .08), (1.18 + q * .09, 1.65, .03)], .014, 7) for q in (-1, 1)]; [B.box('boya', (q * 2.03, 1.6, .03), (.14, 3.2, .16)) for q in (-1, 1)]
    # açık: katlanır kapılar iki yanda, önde servis bankosu
    B = yeni('acik'); tabela(B)
    for q in (-1, 1):
        B.box('boya', (q * 2.0, 1.6, .05), (.2, 3.2, .18))
        for k in range(3): B.push(tr(q * (1.86 - k * .07), .1, -.02) @ ry(q * (1.35 if k % 2 else 1.8))); [B.box('boya', (-q * x, 1.5, 0), (.06, 2.95, .04)) for x in (.03, .47)]; [B.box('boya', (-q * .25, y, 0), (.5, h, .04)) for y, h in ((.3, .5), (2.95, .08), (1.75, .04))]; B.quad('cam', (-q * .25, 1.7, 0), .4, 2.3); B.pop()
    B.box('boya', (0, 3.12, 0), (3.9, .14, .12)); B.box('boya', (-.75, .52, -.05), (1.7, .94, .34)); [B.box('boya', (-1.42 + k * .335, .53, .125), (.28, .72, .016)) for k in range(5)]; B.box('mermer', (-.75, 1.02, -.03), (1.8, .05, .46)); B.box('mermer', (0, .05, .02), (3.95, .1, .2))
    # kemer: kesme taş kemerli giriş, ahşap doğrama
    B = yeni('kemer'); T = '#cfc0a2'; B.box('boya', (0, 3.62, .05), (3.9, .72, .1)); B.box(T, (0, 4.03, .12), (4.3, .1, .32)); n = 13; R0, sp = 1.62, 1.24
    for i in range(n):                                                             # kemer taşları
        a0, a1 = pi * i / n, pi * (i + 1) / n; g = .012; P4 = [(-r_ * cos(a), sp + r_ * sin(a)) for r_, a in ((R0, a0 + g), (R0 + .34, a0 + g), (R0 + .34, a1 - g), (R0, a1 - g))]; z = .15 if i != n // 2 else .22; c = '#d8caae' if i % 2 else T; B.face(c, [(x, y, z) for x, y in P4], toward=V(0, 2, 9)); [B.face(c, [(*P4[j], z), (*P4[(j + 1) % 4], z), (*P4[(j + 1) % 4], -.1), (*P4[j], -.1)], out=V(sum(p[0] for p in P4) / 4, sum(p[1] for p in P4) / 4, 0)) for j in range(4)]
    for i in range(24):                                                            # kemer üstü dolgu (köşelikler)
        a0, a1 = pi * i / 24, pi * (i + 1) / 24; f = lambda a: (-(R0 + .2) * cos(a), sp + (R0 + .2) * sin(a)); (xa, ya), (xb, yb) = f(a0), f(a1); B.face('#bfb091', [(xa, min(ya, 3.3), .04), (xb, min(yb, 3.3), .04), (xb, 3.3, .04), (xa, 3.3, .04)], toward=V(0, 2, 9)) if min(ya, yb) < 3.29 else None
    for q in (-1, 1): [B.box(T if k % 2 else '#d8caae', (q * 1.82, .16 + k * .31, .02), (.38, .30, .26)) for k in range(4)]
    for q in (-1, 1): x0, x1 = .55, 1.6; xm = q * (x0 + x1) / 2; B.box('boya', (xm, .4, -.12), (x1 - x0, .7, .08)); B.box('boya', (xm, .41, -.075), (.75, .42, .02)); B.box('boya', (xm, .77, -.12), (x1 - x0, .06, .1)); B.box('boya', (q * x0, .82 + .75, -.12), (.07, 1.5, .09)); B.quad('cam', (xm, 1.6, -.12), x1 - x0, 1.6)
    B.box('boya', (0, 2.36, -.12), (2.6, .08, .1)); B.quad('cam', (0, 2.6, -.13), 2.3, .44); [B.box('boya', (R0 * .92 * cos(a) * .5, 2.4 + .2 * sin(a) + .02, -.12), (.035, .46, .05), (0, 0, a - pi / 2)) for a in (.6, 1.1, pi / 2, pi - 1.1, pi - .6)]; [B.box('boya', (x, 1.23, -.14), (.1, 2.25, .05)) for x in (-.46, .46)]; [B.box('boya', (0, y, -.14), (1.0, h, .05)) for y, h in ((.4, .6), (2.28, .1), (1.1, .07))]; B.quad('cam', (0, 1.6, -.14), .85, 1.3); B.tube('altin', [(.4, 1.0, -.11), (.4, 1.0, -.06), (.4, 1.28, -.06), (.4, 1.28, -.11)], .012, 6); B.box('mermer', (0, .05, .02), (3.95, .1, .2))
    # tente: kumaş dilimler (boya / beyaz), dalgalı etek, demir kollar
    B = yeni('tente'); n = 14; z0, z1, y0, y1 = .16, 1.42, 3.16, 2.56; w = 4.0
    for i in range(n):
        x0, x1 = -w / 2 + w * i / n, -w / 2 + w * (i + 1) / n; m = 'boya' if i % 2 == 0 else '#efe9dc'; sag = lambda t: (y0 + (y1 - y0) * t - .05 * sin(t * pi), z0 + (z1 - z0) * t)
        for k in range(4): (ya, za), (yb, zb) = sag(k / 4), sag((k + 1) / 4); q4 = [(x0, ya, za), (x1, ya, za), (x1, yb, zb), (x0, yb, zb)]; B.face(m, q4, toward=V(0, 99, 60), smooth=True); B.face(m, [(x, y - .006, z) for x, y, z in q4], toward=V(0, -99, 0), smooth=True)
        xm, rr = (x0 + x1) / 2, (x1 - x0) / 2; sc = [(x0, y1, z1), (x1, y1, z1), (x1, y1 - .16, z1)] + [(xm + rr * cos(a), y1 - .16 - rr * .55 * sin(a), z1) for a in (.6, 1.2, pi / 2, 1.94, 2.54)] + [(x0, y1 - .16, z1)]; B.face(m, sc, toward=V(0, 2, 99)); B.face(m, [(x, y, z - .006) for x, y, z in sc], toward=V(0, 2, -99))
    for q in (-1, 1): B.tube('#26282b', [(q * 1.9, 2.5, .1), (q * 1.9, y1 + .02, z1 - .03)], .014, 6); B.face('boya', [(q * w / 2, y0, z0), (q * w / 2, y1, z1), (q * w / 2, y1 - .1, z1), (q * w / 2, y0 - .4, z0)], toward=V(q * 99, 2, 0)); B.face('boya', [(q * w / 2 - q * .005, y0, z0), (q * w / 2 - q * .005, y1, z1), (q * w / 2 - q * .005, y1 - .1, z1), (q * w / 2 - q * .005, y0 - .4, z0)], toward=V(0, 2, 0))
    B.tube('#26282b', [(-1.98, y1, z1 - .02), (1.98, y1, z1 - .02)], .016, 6)
    # masa takımı, saksı, menü panosu, kartpostal standı
    g = globals()['F0']; globals()['F0'] = 0; I = Ic('kafe'); I.B = yeni('masa'); I.masa(0, 0, '#efe8da'); I.B = yeni('saksi'); B = I.B; B.box('#4a3a2c', (0, .24, 0), (.5, .48, .5)); [B.box('#6b5238', (0, .24, q * .252), (.4, .36, .01)) for q in (-1, 1)]; r = random.Random(4)
    for _ in range(170): v = V(r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1)); v = v / np.linalg.norm(v) * .3 * r.uniform(.75, 1.05); B.push(tr(v[0], .82 + v[1] * 1.15, v[2]) @ ry(r.random() * 6) @ rx(r.uniform(-1, 1))); B.face(r.choice(['#3f6a34', '#4f7d3e', '#35592c', '#5a8a46']), [(0, -.05, 0), (.03, 0, 0), (0, .06, 0), (-.03, 0, 0)]); B.face(r.choice(['#3f6a34', '#4f7d3e']), [(0, -.05, 0), (-.03, 0, 0), (0, .06, 0), (.03, 0, 0)]); B.pop()
    B.lathe('#2f5228', [(0, .52), (.2, .62), (.27, .82), (.2, 1.05), (0, 1.14)], (0, 0, 0), 12)
    B = yeni('pano')
    for q in (-1, 1): B.push(tr(0, .5, q * .16) @ rx(-q * .3)); B.box('#6b4426', (0, 0, 0), (.6, 1.02, .03)); B.box('#22282a', (0, .02, q * .017), (.5, .86, .008)); [B.box('#efe6cf', (-.05 + (k % 2) * .03, .32 - k * .1, q * .024), (.3 - (k % 3) * .05, .022, .004)) for k in range(7)]; B.pop()
    B = yeni('stand'); B.cyl('#26282b', (0, .02, 0), .22, .04, 18); B.cyl('#26282b', (0, .95, 0), .018, 1.9, 8)
    for a in range(4):
        B.push(ry(a * pi / 2))
        for j in range(5):
            for i in (-1, 0, 1): c = r.choice([['#3a6ea5', '#f2d4a0'], ['#5aa0d8', '#d97b4a'], ['#f2b36b', '#54704a'], ['#1f2f5a', '#c9a55a']]); B.box('#f6f3ea', (i * .14, .62 + j * .25, .2), (.12, .19, .006), (-.12, 0, 0)); B.box(c[0], (i * .14, .655 + j * .25, .2), (.105, .09, .012), (-.12, 0, 0)); B.box(c[1], (i * .14, .575 + j * .25, .209), (.105, .06, .012), (-.12, 0, 0)); B.box('#d9c7a4', (i * .14, .635 + j * .25, .209), (.015, .07, .014), (-.12, 0, 0))
        B.pop()
    globals()['F0'] = g; bpy.ops.wm.read_factory_settings(use_empty=True)
    for n_, b in P.items(): o = mesh(n_, b); print(n_, sum(len(f) - 2 for f in b.f), 'üçgen', flush=True)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/cephe.glb', export_format='GLB', export_materials='EXPORT', export_normals=True, export_texcoords=False, export_yup=True)


def doku(m):
    """Döşenen dokuyu (parke, tuğla) malzemeye bağla: renk de pişirilir"""
    n = m.name
    if n not in TILE or not os.path.exists(f'{DOKU}/{"parke" if n == "ahsap" else n}.jpg'): return
    nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(f'{DOKU}/{"parke" if n == "ahsap" else n}.jpg'), check_existing=True); u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'UVMap'; nt.links.new(u.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])


def ic(tur):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; I = Ic(tur); getattr(I, tur)(); o, lit, cam = mesh('ic', I.B), mesh('parlak', I.L), mesh('cam', I.G)
    for m in o.data.materials: doku(m); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0          # yayılı ışık pişirilir: metal kararmasın
    for q in (lit, cam):
        if q: q.hide_render = True
    for x, y, z, e, c in I.li: d = bpy.data.lights.new('l', 'POINT'); d.energy = e; d.color = c; d.shadow_soft_size = .07; l = bpy.data.objects.new('l', d); l.location = (x, -z, y); sc.collection.objects.link(l)
    d = bpy.data.lights.new('g', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy, d.color = 3.8, 3.0, 45, (.9, .95, 1); l = bpy.data.objects.new('g', d); l.location = (0, -.35, 1.9); l.rotation_euler = (math.radians(80), 0, 0); sc.collection.objects.link(l)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = .12; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .95, .88, 1)
    o.data.uv_layers.new(name='pisir'); o.data.uv_layers['pisir'].active = True; bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=1.2 / SIZE, rotate_method='AXIS_ALIGNED', correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('pisir', SIZE, SIZE, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
    for m in o.data.materials: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t
    sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.max_bounces = 4; sc.cycles.sample_clamp_indirect = 3; sc.render.bake.margin = 3; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, use_clear=True)
    px = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(px); np.save(f'{OUT}/ic-{tur}-ham.npy', px.reshape(SIZE, SIZE, 4)[::-1, :, :3].astype(np.float16))
    # uzak dükkân görseli: aynı oda önden, dik izdüşümle
    for m in o.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes.active)
    if lit:
        lit.hide_render = False
        for m in lit.data.materials: b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value = 1
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2 * W; co = bpy.data.objects.new('c', c); co.location = (0, -3, F0 + (H - F0) / 2); co.rotation_euler = (pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 256, round(256 * (H - F0) / (2 * W)); sc.view_settings.view_transform = 'Standard'; sc.cycles.samples = max(16, SPP // 2); sc.render.filepath = f'{OUT}/on-{tur}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(co)
    if lit:
        for m in lit.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
    o.data.uv_layers.remove(o.data.uv_layers['UVMap']); one = bpy.data.materials.new('ic'); o.data.materials.clear(); o.data.materials.append(one); o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.data.shade_flat()
    for l in [q for q in sc.objects if q.type == 'LIGHT']: bpy.data.objects.remove(l)
    n = sum(len(p.vertices) - 2 for p in o.data.polygons); bpy.ops.export_scene.gltf(filepath=f'{OUT}/ic-{tur}.glb', export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_normals=False, export_yup=True); print(tur, n, 'üçgen', flush=True)


os.makedirs(OUT, exist_ok=True)
for t in SEC or ['cephe'] + TURLER: cephe() if t == 'cephe' else ic(t)
