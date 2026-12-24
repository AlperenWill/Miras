/**
 * Ayasofya — iç mekân kabuğu (baştan). Plan, yapının bilinen düzenini izler:
 *  - kubbe altı kare: dört büyük ayak, kuzey/güneyde iki katlı sütunlu arkad (zeminde 5, galeride 7 kemer), üstte geri çekilmiş
 *    pencereli timpanon ve derin büyük kemer;
 *  - doğu/batı: yarım kubbeler; altlarında köşelerde dört eksedra (zeminde porfir, galeride yeşil sütunlu yarım daire niş, üstünde
 *    altın niş kubbesi); doğuda apsis (mihrap), batıda İmparator Kapısı;
 *  - yan neflerin üstünde galeri döşemesi ve tavanı.
 * Duvarlar kemerli duvar üreticisiyle (archWall.ts) kurulur ve malzeme başına tek geometriye birleştirilir (az çizim çağrısı).
 * Ölçüler yaklaşıktır (hagia.ts); lazer tarama verisi değildir.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { APSE, ARCADE, ARCH_Y, AISLE_Z, BAY, DOME_RISE, EXEDRA_ARCADE, EXEDRA_A, EXEDRA_GAP, EXEDRA_HALF, EXEDRA_R, EXEDRA_SPRING, GALLERY_Y, NARTHEX, NARTHEX_VAULT, NAVE_X, narthexVaultY, PEND_R, R, RING_Y, TYMP_Z, exedrae, tympanumWindows } from './hagia';
import { archPane, archWall, arc, line, type Opening, type Path } from './archWall';
import { goldMosaic, marble, plaster } from './materials';
import { blueBandTexture, laceTexture, medallionTexture, ochreTexture, railingTexture, revetmentTexture, seraphTexture, stainedGlassTexture } from './ornament';
import type { Tier } from './HagiaScene';

const SEG: Record<Tier, number> = { low: 24, medium: 40, high: 64 };
type Key = 'rev' | 'och' | 'cor' | 'gold' | 'plaster' | 'slab' | 'rail';
type Bucket = Record<Key, THREE.BufferGeometry[]>;
const CORNICE = [GALLERY_Y, GALLERY_Y + 0.5] as const;

/** Bir duvarı kuşaklara böler: zeminden galeri silmesine mermer kaplama, silme, üstte aşı boyası. `marbleTo` verilirse
 *  (arkad kemer köşelikleri) mermer o yüksekliğe kadar sürer ve ikinci bir silme eklenir. */
function banded(b: Bucket, path: Path, thick: number, openings: Opening[], top: number | ((s: number) => number), marbleTo?: number) {
  const T = typeof top === 'number' ? () => top : top;
  const add = (k: Key, y0: number, y1: number, th: number, u: [number, number]) => {
    if (typeof top === 'number' && top <= y0) return;
    b[k].push(archWall(path, { y0, y1: (s) => Math.max(y0, Math.min(y1, T(s))), thick: th, openings, uv: u }));
  };
  add('rev', 0, CORNICE[0], thick, [6, 13]);
  add('cor', CORNICE[0], CORNICE[1], thick + 0.45, [2, 2]);
  if (marbleTo) { add('rev', CORNICE[1], marbleTo - 0.35, thick, [6, 13]); add('cor', marbleTo - 0.35, marbleTo, thick + 0.3, [2, 2]); }
  add('och', marbleTo ?? CORNICE[1], Infinity, thick, [8, 8]);
}
const win = (sc: number, w: number, yBot: number, h: number): Opening => ({ s0: sc - w / 2, s1: sc + w / 2, yBot, ySpring: yBot + h - w / 2 });

/** Galeri döşemesi / tavanı için kuzey yarısının dış hattı (güney: z aynası). Boşluk: nef + eksedralar + apsis ağzı.
 *  inset: kuzey arkadı hizasında boşluğun genişlemesi (tavan, timpanonun önünde geri çekilir). */
function halfOutline(inset: number): [number, number][] {
  const pts: [number, number][] = [[-NAVE_X, 0], [-NAVE_X, -AISLE_Z], [NAVE_X, -AISLE_Z], [NAVE_X, -APSE.r]];
  const done = new Set<number>();
  // yarım daire boyunca; α yarım kubbe merkezinden eksene göre açı (kuzey negatif). Eksedra aralığında yay yerine niş yayı.
  const semi = (sx: number, from: number, to: number) => {
    for (let i = 0; i <= 40; i++) {
      const a = from + ((to - from) * i) / 40, e = exedrae().find((q) => q.sx === sx && q.sz < 0 && Math.abs(Math.abs(a) - EXEDRA_A) < EXEDRA_GAP);
      if (!e) { pts.push([sx * R + sx * Math.cos(a) * R, Math.sin(a) * R]); continue; }
      if (done.has(e.theta)) continue; done.add(e.theta);
      const arcPts: [number, number][] = [];
      for (let k = 0; k <= 24; k++) { const t = e.theta - EXEDRA_HALF + (2 * EXEDRA_HALF * k) / 24; arcPts.push([e.c[0] + Math.cos(t) * EXEDRA_R, e.c[1] + Math.sin(t) * EXEDRA_R]); }
      const [lx, lz] = pts[pts.length - 1];
      if (Math.hypot(arcPts[24][0] - lx, arcPts[24][1] - lz) < Math.hypot(arcPts[0][0] - lx, arcPts[0][1] - lz)) arcPts.reverse();
      pts.push(...arcPts);
    }
  };
  semi(1, -APSE.half, -Math.PI / 2);                 // doğu: apsis ağzından kuzeydoğu ayağına
  pts.push([R, -R - inset], [-R, -R - inset]);       // kuzey arkadı
  semi(-1, -Math.PI / 2, 0);                         // batı: kuzeybatı ayağından eksene
  return pts;
}
function slab(y: number, inset: number) {
  const geos = [-1, 1].map((sz) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(halfOutline(inset).map(([x, z]) => new THREE.Vector2(x, sz * z))));
    g.rotateX(Math.PI / 2); g.translate(0, y, 0);
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 5, uv.getY(i) / 5);
    return g.toNonIndexed();
  });
  return mergeGeometries(geos)!;
}

export function Shell({ tier, detail }: { tier: Tier; detail: boolean }) {
  const seg = SEG[tier];
  const M = useMemo(() => {
    const ds = <T extends THREE.Material>(m: T) => { m.side = THREE.DoubleSide; return m; };
    // fotoğraflardaki hardal sarısı: tam metal altın yerine yarı mat (mozaiğin üstü büyük ölçüde boyalı)
    const tone = (m: THREE.MeshStandardMaterial, c: string) => { m.color.set(c); m.metalness = 0.55; m.roughness = 0.45; return m; };
    return {
      domeGold: tone(goldMosaic({ tess: [640, 150], side: THREE.BackSide, detail, lod: [8, 34], pattern: 1 }), '#e3b24a'),
      pendGold: tone(goldMosaic({ tess: [220, 220], side: THREE.DoubleSide, detail, lod: [8, 34], color: '#cf9a36' }), '#d9a743'),
      semiGold: tone(goldMosaic({ tess: [320, 160], side: THREE.BackSide, detail, lod: [8, 34], color: '#c9953a', pattern: 2 }), '#dcaa44'),
      archGold: tone(goldMosaic({ tess: [5, 5], side: THREE.DoubleSide, detail, lod: [8, 34], color: '#b98a3a' }), '#cf9e40'),
      rev: ds(new THREE.MeshStandardMaterial({ map: revetmentTexture(), roughness: 0.42, metalness: 0, envMapIntensity: 0.55 })),
      och: ds(new THREE.MeshStandardMaterial({ map: ochreTexture(), roughness: 0.92, metalness: 0, envMapIntensity: 0.4 })),
      cor: ds(new THREE.MeshStandardMaterial({ map: laceTexture(), roughness: 0.7, metalness: 0, envMapIntensity: 0.5 })),
      rail: new THREE.MeshStandardMaterial({ map: railingTexture(), color: '#ffffff', alphaTest: 0.5, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide }),
      floor: marble('floor', [6, 16], 0.16), carpet: carpetMaterial(),
      slabTop: ds(marble('floor', [1, 1], 0.3)), slabUnder: ds(tone(goldMosaic({ tess: [3, 3], detail: false }), '#8f7136')),
      glass: new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1d6').multiplyScalar(1.6), toneMapped: false, side: THREE.DoubleSide }),
      vitray: new THREE.MeshBasicMaterial({ map: stainedGlassTexture(), color: new THREE.Color(1.5, 1.4, 1.3), toneMapped: false, side: THREE.DoubleSide }),
      band: (() => { const t = blueBandTexture(); t.repeat.set(-2, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.1, side: THREE.BackSide }); })(),
      medal: new THREE.MeshStandardMaterial({ map: medallionTexture(tier === 'low' ? 512 : 1024), roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }),
      // serafimler: yalnızca kuzeydoğudakinin yüzü açık (2009), diğer üçü Osmanlı örtüsüyle
      seraph: [false, true].map((covered) => new THREE.MeshStandardMaterial({ map: seraphTexture(512, covered), transparent: true, roughness: 0.6, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide })),
      narthex: (() => { const m = plaster('#b3a184'); m.side = THREE.BackSide; const none = new THREE.MeshBasicMaterial({ visible: false });
        // tavan: narteksin tonozları altın mozaik kaplıdır; burada düz kutu yüzü altın mozaikle kaplanır (24 × 56 m, ~4 cm taş)
        const top = tone(goldMosaic({ tess: [1, 1], side: THREE.DoubleSide, detail, lod: [8, 34], color: '#b99a52' }), '#8c7340'); top.roughness = 0.6; top.emissiveIntensity = 0.2;
        m.userData.vault = top; return [none, none, none, m, m, m]; })(),
    };
  }, [detail, tier]);

  const G = useMemo(() => {
    const vault = narthexVaultGeometry(), vaultArch = narthexArchGeometry();
    const b: Bucket = { rev: [], och: [], cor: [], gold: [], plaster: [], slab: [], rail: [] };
    type Pane = { pos: THREE.Vector3; rotY: number; w: number; h: number };
    const panes: Pane[] = [], vit: Pane[] = [];
    const tymTop = (s: number) => ARCH_Y + Math.sqrt(Math.max(0, R * R - (s - BAY) * (s - BAY))) + 0.2;
    for (const sz of [-1, 1]) {
      // kuzey/güney arkadı: ayak yüzleri arasında, iki kat
      const p = line(-BAY, sz * R, BAY, sz * R), L = 2 * BAY;
      banded(b, p, 1.3, [{ s0: 0, s1: L, yBot: 0, ySpring: ARCADE.ground.spring, arches: ARCADE.ground.arches }, { s0: 0, s1: L, yBot: GALLERY_Y + ARCADE.gallery.parapet, ySpring: ARCADE.gallery.spring, arches: ARCADE.gallery.arches }], ARCADE.top, ARCADE.top);
      b.cor.push(archWall(p, { y0: ARCADE.top - 0.4, y1: ARCADE.top, thick: 1.9, uv: [2, 2] }));
      // timpanon: geri çekilmiş, 7 + 5 pencere
      const tw = tympanumWindows().filter((w) => Math.sign(w.pos[2]) === sz);
      b.och.push(archWall(line(-BAY, sz * TYMP_Z, BAY, sz * TYMP_Z), { y0: ARCADE.top, y1: tymTop, thick: 0.8, uv: [8, 8], openings: tw.map((w) => win(w.pos[0] + BAY, 1.7, w.pos[1] - 1.55, 3.1)) }));
      // büyük kemer: derin kemer alnı (sofit altın mozaik)
      const sh = new THREE.Shape(), a0 = Math.acos(BAY / R), W = R + 3.5;
      sh.moveTo(-W, ARCH_Y); sh.lineTo(-BAY, ARCH_Y); sh.lineTo(-BAY, ARCH_Y + Math.sin(a0) * R); sh.absarc(0, ARCH_Y, R, Math.PI - a0, a0, true); sh.lineTo(BAY, ARCH_Y); sh.lineTo(W, ARCH_Y); sh.lineTo(W, RING_Y + 0.5); sh.lineTo(-W, RING_Y + 0.5); sh.lineTo(-W, ARCH_Y);
      const ag = new THREE.ExtrudeGeometry(sh, { depth: TYMP_Z - R + 0.4, bevelEnabled: false, curveSegments: seg });
      ag.translate(0, 0, R); if (sz < 0) ag.scale(1, 1, -1);
      b.gold.push(ag.index ? ag.toNonIndexed() : ag);   // ExtrudeGeometry zaten indekssiz
      // dış duvar (yan nef + galeri)
      const o = line(-NAVE_X, sz * AISLE_Z, NAVE_X, sz * AISLE_Z);
      b.rev.push(archWall(o, { y0: 0, y1: GALLERY_Y, thick: 0, uv: [6, 13] }));
      b.och.push(archWall(o, { y0: GALLERY_Y, y1: ARCH_Y, thick: 0, uv: [8, 8] }));
      // doğu/batı uç duvarları (yan nef boyunca)
      for (const sx of [-1, 1]) {
        const e = line(sx * NAVE_X, sz * APSE.r, sx * NAVE_X, sz * AISLE_Z);
        b.rev.push(archWall(e, { y0: 0, y1: GALLERY_Y, thick: 0, uv: [6, 13] })); b.och.push(archWall(e, { y0: GALLERY_Y, y1: ARCH_Y, thick: 0, uv: [8, 8] }));
      }
    }
    // dört büyük ayak: dört yüz
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x0 = sx * R - 3.5, x1 = sx * R + 3.5, z0 = sz * 18.5 - 3, z1 = sz * 18.5 + 3;
      for (const p of [line(x0, z0, x1, z0), line(x1, z0, x1, z1), line(x1, z1, x0, z1), line(x0, z1, x0, z0)]) banded(b, p, 0, [], ARCH_Y);
    }
    // doğu ve batı yarım daire duvarları: eksedra ağızları, doğuda apsis, batıda İmparator Kapısı
    for (const sx of [-1, 1]) {
      const a0 = sx > 0 ? -Math.PI / 2 : Math.PI / 2, a1 = a0 + Math.PI, p = arc(sx * R, 0, R, a0, a1), at = (a: number) => R * (a - a0);
      const mid = sx > 0 ? 0 : Math.PI, ops: Opening[] = [];
      for (const sz of [-1, 1]) { const a = sx > 0 ? sz * EXEDRA_A : Math.PI - sz * EXEDRA_A; ops.push({ s0: at(a) - R * EXEDRA_GAP, s1: at(a) + R * EXEDRA_GAP, yBot: 0, ySpring: EXEDRA_SPRING }); }
      if (sx > 0) ops.push({ s0: at(mid) - R * APSE.half, s1: at(mid) + R * APSE.half, yBot: 0, ySpring: APSE.springY });
      else { ops.push({ s0: at(mid) - 1.9, s1: at(mid) + 1.9, yBot: 0, ySpring: 5.3 }); for (const k of [-1, 0, 1]) { const o = win(at(mid) + k * 3.4, 1.9, 15, 4.4); ops.push(o); const s = (o.s0 + o.s1) / 2, [x, z] = p.at(s); panes.push({ pos: new THREE.Vector3(x - 0.45, 17.2, z), rotY: Math.PI / 2, w: 1.9, h: 4.4 }); } }
      ops.sort((u, v) => u.s0 - v.s0);
      banded(b, p, 1.0, ops, ARCH_Y);
    }
    // eksedralar: niş duvarı (zemin 3, galeri 7 kemer) + altın niş kubbesi
    for (const e of exedrae()) {
      const p = arc(e.c[0], e.c[1], EXEDRA_R, e.theta - EXEDRA_HALF, e.theta + EXEDRA_HALF), L = p.length;
      banded(b, p, 0.9, [{ s0: 0, s1: L, yBot: 0, ySpring: EXEDRA_ARCADE.ground.spring, arches: EXEDRA_ARCADE.ground.arches }, { s0: 0, s1: L, yBot: GALLERY_Y + 1.1, ySpring: EXEDRA_ARCADE.gallery.spring, arches: EXEDRA_ARCADE.gallery.arches }], EXEDRA_SPRING);
    }
    // apsis duvarı: üstte üç, altta iki pencere (ortada mihrap)
    {
      const p = arc(APSE.cx, 0, APSE.r, -Math.PI / 2, Math.PI / 2), L = p.length, ops: Opening[] = [];
      for (const t of [0.25, 0.5, 0.75]) ops.push(win(L * t, 1.6, 13.6, 3.6));
      for (const t of [0.22, 0.78]) ops.push(win(L * t, 1.4, 5, 3.2));
      ops.sort((u, v) => u.s0 - v.s0);
      for (const o of ops) { const s = (o.s0 + o.s1) / 2, [x, z] = p.at(s), [nx, nz] = p.normal(s); vit.push({ pos: new THREE.Vector3(x - nx * 0.42, (o.yBot + o.ySpring + (o.s1 - o.s0) / 2) / 2, z - nz * 0.42), rotY: Math.atan2(-nx, -nz), w: o.s1 - o.s0, h: o.ySpring + (o.s1 - o.s0) / 2 - o.yBot }); }
      banded(b, p, 0.8, ops, APSE.springY);
    }
    // yarım kubbelerin eteğinde beşer pencere
    for (const sx of [-1, 1]) for (const k of [-2, -1, 0, 1, 2]) {
      const a = (sx > 0 ? 0 : Math.PI) + k * 0.5, e = 0.13, rr = R - 0.1;
      panes.push({ pos: new THREE.Vector3(sx * R + Math.cos(a) * Math.cos(e) * rr, ARCH_Y + Math.sin(e) * rr + 0.4, Math.sin(a) * Math.cos(e) * rr), rotY: Math.atan2(-Math.cos(a), -Math.sin(a)), w: 1.3, h: 2.6 });
    }
    // galeri korkulukları: silmenin üstünde, nefe bakan yüzde (kuzey/güney arkadı ve eksedralar)
    const RAIL = { y0: CORNICE[1], y1: CORNICE[1] + 1.1, thick: 0, uv: [1.2, 1.1] as [number, number] };
    for (const sz of [-1, 1]) b.rail.push(archWall(line(-BAY, sz * (R - 0.8), BAY, sz * (R - 0.8)), RAIL));
    for (const e of exedrae()) b.rail.push(archWall(arc(e.c[0], e.c[1], EXEDRA_R - 0.62, e.theta - EXEDRA_HALF, e.theta + EXEDRA_HALF), RAIL));
    const merge = (k: Key) => (b[k].length ? mergeGeometries(b[k].map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { if (!g.attributes.normal) g.computeVertexNormals(); return g; }))! : null);
    // pencere camları (batı ve apsis): tek InstancedMesh
    const glass = mergeGeometries(panes.map((w) => archPane(w.w, w.h).rotateY(w.rotY).translate(w.pos.x, w.pos.y, w.pos.z).toNonIndexed()))!;
    // apsis vitrayları: uv tüm pencereye yayılır (0–1)
    const vitray = mergeGeometries(vit.map((w) => { const g = archPane(w.w, w.h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w.w + 0.5, uv.getY(i) / w.h + 0.5); return g.rotateY(w.rotY).translate(w.pos.x, w.pos.y, w.pos.z).toNonIndexed(); }))!;
    // apsis duvarında, alt ve üst pencereler arasında lacivert yazı kuşağı
    const band = new THREE.CylinderGeometry(APSE.r - 0.43, APSE.r - 0.43, 0.9, 32, 1, true, 0, Math.PI);
    return { vault, vaultArch,
      rev: merge('rev'), och: merge('och'), rail: merge('rail'), cor: merge('cor'), gold: merge('gold'), glass, vitray, band,
      floorTop: slab(GALLERY_Y, 0), floorUnder: slab(GALLERY_Y - 0.5, 0),
      ceilUnder: slab(ARCADE.top - 0.4, 0.9), ceilTop: slab(ARCADE.top, 0.9),
      dome: new THREE.SphereGeometry(R, seg, Math.round(seg / 3), 0, Math.PI * 2, 0, Math.PI / 2).scale(1, DOME_RISE / R, 1),
      pend: pendentiveGeometry(Math.round(seg * 0.75)),
      semiE: new THREE.SphereGeometry(R, seg, Math.round(seg / 3), Math.PI / 2, Math.PI, 0, Math.PI / 2),
      semiW: new THREE.SphereGeometry(R, seg, Math.round(seg / 3), -Math.PI / 2, Math.PI, 0, Math.PI / 2),
      conch: new THREE.SphereGeometry(APSE.r, 24, 10, Math.PI / 2, Math.PI, 0, Math.PI / 2),
      exConch: exedrae().map((e) => ({ e, g: new THREE.SphereGeometry(EXEDRA_R, 28, 10, Math.PI - e.theta - EXEDRA_HALF, 2 * EXEDRA_HALF, 0, Math.PI / 2) })),
      molding: new THREE.TorusGeometry(R, 0.32, 6, seg, Math.PI),
    };
  }, [seg, M.glass]);

  // serafimler: dört pandantifin ortasında, pandantif küresine teğet (7 m düzlem; eğrilik payı için 0,35 m önde)
  const seraphs = useMemo(() => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => {
    const d = 17.2 / Math.SQRT2, x = sx * d, z = sz * d, y = ARCH_Y + Math.sqrt(PEND_R * PEND_R - 17.2 * 17.2), n = new THREE.Vector3(-x, ARCH_Y - y, -z).normalize();
    const pos = new THREE.Vector3(x, y, z).addScaledVector(n, 0.35), m = new THREE.Matrix4().lookAt(pos, pos.clone().add(n), new THREE.Vector3(0, 1, 0));
    return { open: sx > 0 && sz < 0, pos, q: new THREE.Quaternion().setFromRotationMatrix(m).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)) };
  }), []);
  const carpetGeo = useMemo(() => carpetGeometry(2 * NAVE_X + 9, 2 * AISLE_Z), []);
  const medalY = RING_Y + DOME_RISE * Math.cos(Math.asin(4.2 / R)) - 0.12;
  return (
    <group>
      {/* zemin: içeride turkuaz halı; narteks mermer */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.5, 0, 0]} material={M.carpet} receiveShadow geometry={carpetGeo} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(NARTHEX.x0 - 1 + NARTHEX.x1) / 2, 0, 0]} material={M.floor}><planeGeometry args={[NARTHEX.x1 - NARTHEX.x0 + 1, 2 * AISLE_Z]} /></mesh>
      {/* duvarlar: malzeme başına tek geometri */}
      {G.rev && <mesh geometry={G.rev} material={M.rev} receiveShadow />}
      {G.och && <mesh geometry={G.och} material={M.och} />}
      {G.cor && <mesh geometry={G.cor} material={M.cor} />}
      {G.gold && <mesh geometry={G.gold} material={M.archGold} />}
      {G.rail && <mesh geometry={G.rail} material={M.rail} />}
      <mesh geometry={G.glass} material={M.glass} />
      <mesh geometry={G.vitray} material={M.vitray} />
      <mesh geometry={G.band} material={M.band} position={[APSE.cx, 10.6, 0]} />
      {/* galeri döşemesi ve tavanı */}
      <mesh geometry={G.floorTop} material={M.slabTop} /><mesh geometry={G.floorUnder} material={M.slabUnder} />
      <mesh geometry={G.ceilUnder} material={M.och} /><mesh geometry={G.ceilTop} material={M.cor} />
      {/* kubbe, kasnak silmesi, madalyon, pandantifler, serafimler */}
      <mesh geometry={G.dome} material={M.domeGold} position={[0, RING_Y, 0]} />
      <mesh position={[0, RING_Y, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.cor}><torusGeometry args={[R - 0.1, 0.45, 6, seg]} /></mesh>
      <mesh position={[0, medalY, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.medal}><circleGeometry args={[4.2, seg]} /></mesh>
      <mesh geometry={G.pend} material={M.pendGold} />
      {seraphs.map((s, i) => <mesh key={i} position={s.pos} quaternion={s.q} material={M.seraph[s.open ? 0 : 1]}><planeGeometry args={[7, 7]} /></mesh>)}
      {/* büyük kemer silmeleri */}
      {[-1, 1].map((s) => <mesh key={`n${s}`} geometry={G.molding} material={M.cor} position={[0, ARCH_Y, s * (R - 0.05)]} />)}
      {[-1, 1].map((s) => <mesh key={`e${s}`} geometry={G.molding} material={M.cor} position={[s * (R - 0.05), ARCH_Y, 0]} rotation={[0, Math.PI / 2, 0]} />)}
      {/* yarım kubbeler, apsis konku, eksedra nişleri */}
      <mesh geometry={G.semiE} material={M.semiGold} position={[R, ARCH_Y, 0]} />
      <mesh geometry={G.semiW} material={M.semiGold} position={[-R, ARCH_Y, 0]} />
      <mesh geometry={G.conch} material={M.semiGold} position={[APSE.cx, APSE.springY, 0]} />
      {G.exConch.map(({ e, g }, i) => <mesh key={i} geometry={g} material={M.semiGold} position={[e.c[0], EXEDRA_SPRING, e.c[1]]} />)}
      {/* narteks: karanlık, alçak tavanlı giriş; nefe açılan duvar */}
      <mesh position={[(NARTHEX.x0 + NARTHEX.x1) / 2, NARTHEX.h / 2, 0]} material={M.narthex}><boxGeometry args={[NARTHEX.x1 - NARTHEX.x0, NARTHEX.h, 56]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={M.rev} position={[-32, NARTHEX.h / 2, s * 15.1]}><boxGeometry args={[2.1, NARTHEX.h, 26.2]} /></mesh>)}
      <mesh material={M.rev} position={[-32, 8.35, 0]}><boxGeometry args={[2.1, 2.3, 4]} /></mesh>
      {/* dış ve iç narteks arasındaki duvar: ortada kapı */}
      {[-1, 1].map((s) => <mesh key={`m${s}`} material={M.rev} position={[NARTHEX.mid, NARTHEX.h / 2, s * 15]}><boxGeometry args={[1, NARTHEX.h, 26.2]} /></mesh>)}
      <mesh material={M.rev} position={[NARTHEX.mid, 8.1, 0]}><boxGeometry args={[1, 2.8, 3.9]} /></mesh>
      {/* narteks tonozları (altın mozaik) ve bölmeler arasındaki kuşak kemerleri */}
      <mesh geometry={G.vault} material={(M.narthex[3] as THREE.Material).userData.vault} />
      <mesh geometry={G.vaultArch} material={M.slabTop} />
    </group>
  );
}

/* ---------- yardımcılar ---------- */
/** Narteks tonozları: oda başına ızgara (bölme başına 24 × 24), uv dünya metresi / 0,04 → mozaik taşı ≈ 4 cm (tess 1).
 *  Izgara, sırtların (x/a = ±z/b köşegenleri) üstünden geçtiği için köşeli kırımlar bölme ızgarasıyla yakalanır. */
function narthexVaultGeometry() {
  const V = NARTHEX_VAULT, N = 24, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const [x0, x1] of V.rooms) {
    const base = pos.length / 3, nx = N, nz = N * V.bays;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + (x1 - x0) * (i / nx), z = -V.z + 2 * V.z * (j / nz);
      pos.push(x, narthexVaultY(x, z), z); uv.push(x / 0.04, z / 0.04);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      // köşegen, sırt yönüne göre seçilir (bölmenin çeyreğine göre): kırım düz görünür
      const qi = (i % nx) < nx / 2, qj = (j % N) < N / 2;
      if (qi === qj) idx.push(a, d, b, a, c, d); else idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
}
/** Bölmeler arasındaki kuşak kemerleri: tonoz kesitinin altında 0,5 m geniş, 0,3 m kalın şerit */
function narthexArchGeometry() {
  const V = NARTHEX_VAULT, parts: THREE.BufferGeometry[] = [], bay = (2 * V.z) / V.bays;
  for (const [x0, x1] of V.rooms) for (let k = 1; k < V.bays; k++) {
    const z = -V.z + k * bay, pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) { const x = x0 + (x1 - x0) * (i / 24); pts.push(new THREE.Vector2(x, narthexVaultY(x, z) - 0.02)); }
    const inner = pts.map((p) => new THREE.Vector2(p.x, p.y - 0.3)).reverse(), shape = new THREE.Shape([...pts, ...inner]);
    parts.push(new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: false }).translate(0, 0, z - 0.25));
  }
  return mergeGeometries(parts)!;
}
function pendentiveGeometry(n: number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const P = (i: number, j: number) => { const x = -R + (2 * R * i) / n, z = -R + (2 * R * j) / n; return [x, ARCH_Y + Math.sqrt(Math.max(0, PEND_R * PEND_R - x * x - z * z)), z]; };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const p = P(i, j); pos.push(...p); uv.push(i / n, j / n); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(([a, b]) => { const p = P(a, b); return Math.hypot(p[0], p[2]); });
    if (Math.max(...c) < R) continue;   // kubbe halkasının içi: kubbe örter
    const a = j * (n + 1) + i; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Halı: turkuaz zemin, saf çizgileri ve hav dokusu (1024² canvas, dosya yok).
 *  v22: yürürken titreme ve "ızgara" görüntüsü giderildi: piksel gürültüsü yerine yumuşak hav lekeleri, seccade nişleri düşük kontrastlı,
 *  açık renkli kenar çizgileri kaldırıldı (uzakta ve hareket hâlinde moiré yapıyordu); saf çizgisi korunur. */
function carpetMaterial() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!;
  let sd = 21; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // hav: bulanık, düşük kontrastlı lekeler (tekrarlı ince piksel deseni yürürken kıpırdar). Küçük tuvale çizilip büyütülür:
  // leke başına `filter: blur` açılışı 3–4 sn donduruyordu
  const K = 128, k = document.createElement('canvas'); k.width = k.height = K; const f = k.getContext('2d')!;
  f.fillStyle = '#1b6c65'; f.fillRect(0, 0, K, K); f.scale(K / S, K / S);
  for (let i = 0; i < 260; i++) { f.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,30,28,.035)'; f.beginPath(); f.ellipse(r() * S, r() * S, 20 + r() * 50, 10 + r() * 30, r() * 3, 0, 6.283); f.fill(); }
  g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, S, S);
  g.setTransform(0, 2, -2, 0, S, 0);   // desen 90° döner (512 birimlik çizim 1024'e ölçeklenir): nişlerin ucu +x (doğu, kıble), saf çizgileri kuzey–güney
  g.fillStyle = 'rgba(10,58,54,.55)'; g.fillRect(0, 0, 512, 7); g.fillStyle = 'rgba(214,182,104,.32)'; g.fillRect(0, 8, 512, 2);   // saf çizgisi
  for (let x = 0; x < 512; x += 64) {   // her namaz yeri: sivri kemerli niş, yalnızca biraz koyu iç (kenar çizgisi yok)
    g.beginPath(); g.moveTo(x + 8, 506); g.lineTo(x + 8, 250); g.quadraticCurveTo(x + 10, 200, x + 32, 176); g.quadraticCurveTo(x + 54, 200, x + 56, 250); g.lineTo(x + 56, 506);
    g.fillStyle = 'rgba(8,58,54,.16)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(214,182,104,.12)'; g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(59, 14); t.anisotropy = 16;   // bir saf ≈ 1,2 m derin, niş ≈ 0,55 m geniş
  return new THREE.MeshPhysicalMaterial({ map: t, normalMap: pileNormal(), normalScale: new THREE.Vector2(0.45, 0.45), vertexColors: true, roughness: 0.85, metalness: 0, sheen: 0.25, sheenColor: new THREE.Color('#2A9D8F'), sheenRoughness: 0.7, envMapIntensity: 0.25 });
}
/** Hav (halı lifi) normal haritası: bulanık rastgele yükseklikten türetilir, 256² karo ≈ 0,3 m; uzakta mipmap ile düzleşir (titreşim yapmaz) */
function pileNormal() {
  const N = 256, h = new Float32Array(N * N); let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < h.length; i++) h[i] = r();
  for (let pass = 0; pass < 2; pass++) { const o = new Float32Array(h.length); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) a += h[((y + dy + N) % N) * N + ((x + dx + N) % N)]; o[y * N + x] = a / 9; } h.set(o); }
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (h[y * N + ((x + 1) % N)] - h[y * N + ((x - 1 + N) % N)]) * 6, dy = (h[((y + 1) % N) * N + x] - h[((y - 1 + N) % N) * N + x]) * 6, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(236, 200); t.anisotropy = 8; return t;
}
/** Halı zemini: büyük ölçekte hafif ton farkı (tekrar hissini kırar) ve duvar diplerinde hafif kararma; köşe rengi olarak */
function carpetGeometry(w: number, d: number) {
  const g = new THREE.PlaneGeometry(w, d, 48, 40), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);   // döndürmeden önce: y = -z
    const n = 0.035 * Math.sin(x * 0.21 + 1.3) * Math.cos(y * 0.17) + 0.025 * Math.sin(x * 0.53 + y * 0.41) + 0.02 * Math.cos(x * 0.09 - y * 0.23);
    const edge = Math.min(1, Math.max(0, (Math.abs(y) - (d / 2 - 4)) / 4));
    const v = 0.97 + n - edge * 0.12; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
