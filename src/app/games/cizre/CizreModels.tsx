/**
 * Cizre Kırmızı Medrese — 3B modeller: avlunun çevresinde altı taş, üstü kırmızı tuğla kanatlar; kuzeyde eyvanlı cami ve tuğla kubbe,
 * batıda küçük kubbeli türbe, avlu yüzlerinde sivri kemerli derin eyvanlar, güneyde taç kapı, ortada kuyu; avludaki üç tuğla pano.
 * Ölçüler, oda düzeni ve tuğla desenleri TEMSİLÎDİR (docs/CIZRE.md).
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bx, groundTex, mountainGeo, stoneTex, weather } from '../shared/scenery';
import { COURT, GATE, PATCHES, SHELL_RECT, WALL_H, WELL, type Dir, type Patch } from './site';

export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 5) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
type Parts = THREE.BufferGeometry[];
const slab = (p: Parts, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, s = 2) => { if (x1 - x0 < 0.01 || z1 - z0 < 0.01 || y1 - y0 < 0.01) return; const g = bx(x1 - x0, y1 - y0, z1 - z0, s); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); p.push(g); };
const S = SHELL_RECT, C = COURT;

export interface Mats { brick: THREE.MeshStandardMaterial; stone: THREE.MeshStandardMaterial; dark: THREE.MeshStandardMaterial; pave: THREE.MeshStandardMaterial; wood: THREE.MeshStandardMaterial; basalt: THREE.MeshStandardMaterial }
export function useMats(): Mats {
  return useMemo(() => {
    const brick = canvasTex(256, 256, (g, r) => { g.fillStyle = '#a8917a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) for (let x = -((y / 16) % 2) * 16; x < 256; x += 32) { const v = 0.82 + r() * 0.3; g.fillStyle = `rgb(${(150 * v) | 0},${(70 * v) | 0},${(52 * v) | 0})`; g.fillRect(x + 1.5, y + 1.5, 29, 13); } for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 1.5, 1.5); } });
    const st = stoneTex('cizre-moloz', ['#a69a86', '#9a8e7a', '#b2a690', '#8f8470'], [22, 20], [30, 40]);
    const pave = canvasTex(256, 256, (g, r) => { g.fillStyle = '#9c8f7c'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { const v = 0.85 + r() * 0.25; g.fillStyle = `rgb(${(158 * v) | 0},${(152 * v) | 0},${(146 * v) | 0})`; g.fillRect(x + 2, y + 2, 28, 28); } });
    pave.repeat.set(14, 14);
    return {
      brick: weather(new THREE.MeshStandardMaterial({ map: brick, color: '#b3a49c', roughness: 0.92 })),
      stone: weather(new THREE.MeshStandardMaterial({ map: st.map, bumpMap: st.bump, bumpScale: 0.6, roughness: 0.94 })),
      dark: new THREE.MeshStandardMaterial({ color: '#2a1d16', roughness: 1 }),
      pave: new THREE.MeshStandardMaterial({ map: pave, roughness: 0.95 }),
      wood: new THREE.MeshStandardMaterial({ color: '#7a2a20', roughness: 0.8 }),
      basalt: new THREE.MeshStandardMaterial({ map: st.map, bumpMap: st.bump, bumpScale: 0.8, color: '#7d7874', roughness: 0.95 }),
    };
  }, []);
}

/** Sivri kemer eğrisi: (0,0) tabanlı açıklık yolu */
function sivri<Tp extends THREE.Path>(s: Tp, u: number, w: number, h: number): Tp { const r = w / 2, sp = h - r * 1.15; s.moveTo(u - r, 0); s.lineTo(u - r, sp); s.quadraticCurveTo(u - r, sp + r * 0.75, u, h); s.quadraticCurveTo(u + r, sp + r * 0.75, u + r, sp); s.lineTo(u + r, 0); return s; }
/** Avlu yüzleri: her yüzde sivri kemerli eyvanlar [u, genişlik, yükseklik]; u yüz boyunca (soldan sağa, bakana göre). Tuğla panoların yeri dolu kalır */
const DEPTH = 1.9, EYV: { at: [number, number]; ry: number; half: number; list: [number, number, number][]; h: number }[] = [
  { at: [0, C.z0], ry: 0, half: 10, h: WALL_H + 1.2, list: [[-6.4, 3.2, 4.6], [0, 5, 6.6]] },
  { at: [0, C.z1], ry: Math.PI, half: 10, h: WALL_H, list: [[-6.4, 3.2, 4.6], [6.4, 3.2, 4.6]] },
  { at: [C.x0, 0], ry: Math.PI / 2, half: 8, h: WALL_H, list: [[-5.4, 3.2, 4.6], [-1.2, 3.4, 5.8], [5.6, 3, 4.6]] },
  { at: [C.x1, 0], ry: -Math.PI / 2, half: 8, h: WALL_H, list: [[-5.4, 3.2, 4.6], [5.4, 3, 4.6]] },
];
/** Kanatlar: altı taş, üstü kırmızı tuğla; avlu yüzünde derin eyvanlar (gerçek fotoğraflardaki düzene göre), güneyde açık taç kapı */
export function Madrasa({ m }: { m: Mats }) {
  const g = useMemo(() => { const stone: Parts = [], brick: Parts = [], dark: Parts = [], wood: Parts = [], gx = GATE.w / 2, D = DEPTH, PL = 0.7;
    const block = (x0: number, x1: number, z0: number, z1: number, h = WALL_H) => { slab(stone, x0, x1, z0, z1, -0.5, PL, 2.5); slab(brick, x0, x1, z0, z1, PL, h, 2); };
    const cap = (x0: number, x1: number, z0: number, z1: number, h: number) => slab(brick, x0 - 0.12, x1 + 0.12, z0 - 0.12, z1 + 0.12, h, h + 0.28, 1.5);
    block(S.x0, C.x0 - D, S.z0, S.z1); block(C.x1 + D, S.x1, S.z0, S.z1); block(C.x0 - D, C.x1 + D, S.z0, C.z0 - D, WALL_H + 1.2);
    block(C.x0 - D, -gx - 0.6, C.z1 + D, S.z1); block(gx + 0.6, C.x1 + D, C.z1 + D, S.z1);
    cap(S.x0, C.x0, S.z0, S.z1, WALL_H); cap(C.x1, S.x1, S.z0, S.z1, WALL_H); cap(C.x0, C.x1, S.z0, C.z0, WALL_H + 1.2); cap(C.x0, C.x1, C.z1, S.z1, WALL_H);
    // köşe dolguları ve kapı geçidinin yan duvarları
    for (const sx of [-1, 1]) for (const [z0, z1] of [[C.z0 - D, C.z0], [C.z1, C.z1 + D]] as const) slab(brick, sx < 0 ? C.x0 - D : C.x1, sx < 0 ? C.x0 : C.x1 + D, z0, z1, -0.3, WALL_H, 2);
    // avlu yüzleri: kemer boşluklu kalın duvar, arkada tuğla niş, nişte ahşap kapı ve küçük pencere
    for (const F of EYV) { const put = (q: THREE.BufferGeometry, out: Parts) => { q.rotateY(F.ry); q.translate(F.at[0], 0, F.at[1]); out.push(q); }, south = F.ry === Math.PI, L = [...F.list, ...(south ? [[0, GATE.w, 4.2] as [number, number, number]] : [])].sort((a, b) => a[0] - b[0]);
      const sh = new THREE.Shape(); sh.moveTo(-F.half, 0); for (const [u, w, h] of L) { const r = w / 2, sp = h - r * 1.15; sh.lineTo(u - r, 0); sh.lineTo(u - r, sp); sh.quadraticCurveTo(u - r, sp + r * 0.75, u, h); sh.quadraticCurveTo(u + r, sp + r * 0.75, u + r, sp); sh.lineTo(u + r, 0); } sh.lineTo(F.half, 0); sh.lineTo(F.half, F.h); sh.lineTo(-F.half, F.h); sh.closePath();
      const w = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 10 }); w.translate(0, 0, -D); const uv = w.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2); put(w, brick);
      for (const [u, ww, h] of F.list) { const big = h > 6, dw = big ? 1.7 : 1.1, dh = big ? 2.6 : 2, fr = new THREE.ShapeGeometry(sivri(new THREE.Shape(), u, dw + 0.4, dh + 0.7), 8), dr = new THREE.PlaneGeometry(dw, dh), wi = new THREE.ShapeGeometry(sivri(new THREE.Shape(), 0, 0.6, 1), 6); fr.translate(0, 0, -D + 0.02); dr.translate(u, dh / 2, -D + 0.04); wi.translate(u, dh + 0.95, -D + 0.03); put(fr, dark); put(dr, wood); if (h > 5) put(wi, dark);
        const fl = new THREE.PlaneGeometry(ww, D); fl.rotateX(-Math.PI / 2); fl.translate(u, 0.03, -D / 2); put(fl, stone); } }
    // taç kapı: dışa taşan taş çerçeve, içinden geçilen sivri kemerli açıklık (önceden koyu levhayla kapalıydı)
    { const sh = new THREE.Shape(), r = gx, h = 4.2, sp = h - r * 1.15; sh.moveTo(-3.4, -0.5); sh.lineTo(-r, -0.5); sh.lineTo(-r, sp); sh.quadraticCurveTo(-r, sp + r * 0.75, 0, h); sh.quadraticCurveTo(r, sp + r * 0.75, r, sp); sh.lineTo(r, -0.5); sh.lineTo(3.4, -0.5); sh.lineTo(3.4, WALL_H + 1.6); sh.lineTo(-3.4, WALL_H + 1.6); sh.closePath();
      const z0 = C.z1 + D, p = new THREE.ExtrudeGeometry(sh, { depth: S.z1 + 0.8 - z0, bevelEnabled: false, curveSegments: 10 }); p.translate(0, 0, z0); const uv = p.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2); stone.push(p);
      slab(stone, -3.6, 3.6, S.z1 - 0.2, S.z1 + 0.95, WALL_H + 1.6, WALL_H + 1.95, 2); }
    // avluda bazalt kuyu bileziği
    const well = new THREE.CylinderGeometry(WELL.r, WELL.r + 0.05, 0.95, 8), uw = well.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uw.count; i++) uw.setXY(i, uw.getX(i) * 3, uw.getY(i) * 0.4); well.translate(WELL.x, 0.47, WELL.z);
    return { stone: merge(stone), brick: merge(brick), dark: merge(dark), wood: merge(wood), well }; }, []);
  // cami kubbesi ve türbe kubbesi (tuğla), kasnaklar
  const domes = useMemo(() => { const p: Parts = [];
    const dome = (x: number, z: number, r: number, y: number) => { const drum = new THREE.CylinderGeometry(r * 1.07, r * 1.07, 1.2, 8); { const u = drum.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r * 3, u.getY(i) * 0.6); } drum.rotateY(Math.PI / 8); drum.translate(x, y + 0.6, z); p.push(drum); const d = new THREE.SphereGeometry(r * 0.96, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2); d.translate(x, y + 1.2, z);
      const uv = d.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * 3, uv.getY(i) * r * 0.8); p.push(d); };
    dome(0, (S.z0 + C.z0) / 2, 4.2, WALL_H + 1.5); dome((S.x0 + C.x0) / 2, 5, 2.2, WALL_H + 0.3);
    return merge(p); }, []);
  return <group>
    <mesh geometry={g.stone} material={m.stone} castShadow receiveShadow />
    <mesh geometry={g.brick} material={m.brick} castShadow receiveShadow />
    <mesh geometry={g.dark} material={m.dark} />
    <mesh geometry={g.wood} material={m.wood} />
    <mesh geometry={g.well} material={m.basalt} castShadow receiveShadow />
    <mesh geometry={domes} material={m.brick} castShadow receiveShadow />
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, (C.z0 + C.z1) / 2]} receiveShadow><planeGeometry args={[C.x1 - C.x0, C.z1 - C.z0]} /><primitive object={m.pave} attach="material" /></mesh>
  </group>;
}

/* ===================== tuğla panoları ===================== */
/** Pano çizimi (tuval ve oyun içi panel için ortak): eksik ve seçilmiş tuğlalar */
export function drawPatch(g: CanvasRenderingContext2D, p: Patch, picks: Record<string, Dir>, W: number, H: number, sel?: string) {
  const cw = W / p.cols, ch = H / p.rows; g.fillStyle = '#d8c4a6'; g.fillRect(0, 0, W, H);
  for (let c = 0; c < p.cols; c++) for (let r = 0; r < p.rows; r++) {
    const key = `${p.id}:${c}:${r}`, miss = p.missing.some(([a, b]) => a === c && b === r), d = miss ? picks[key] : p.orient(c, r), x = c * cw, y = r * ch;
    if (miss && !d) { g.fillStyle = '#2a1d16'; g.fillRect(x + 3, y + 3, cw - 6, ch - 6); }
    if (d) { g.save(); g.translate(x + cw / 2, y + ch / 2); const L = Math.min(cw, ch) * (d === '/' || d === '\\' ? 1.05 : 0.86), T = Math.min(cw, ch) * 0.3;
      g.rotate(d === '—' ? 0 : d === '|' ? Math.PI / 2 : d === '/' ? -Math.PI / 4 : Math.PI / 4); g.fillStyle = miss ? '#c2603f' : '#a5482f'; g.fillRect(-L / 2, -T / 2, L, T); g.strokeStyle = 'rgba(60,20,10,0.5)'; g.lineWidth = 2; g.strokeRect(-L / 2, -T / 2, L, T); g.restore(); }
    if (miss && sel === key) { g.strokeStyle = '#ffd27a'; g.lineWidth = 5; g.strokeRect(x + 3, y + 3, cw - 6, ch - 6); }
  }
}
export function Patches({ picks, solved }: { picks: Record<string, Dir>; solved: string[] }) {
  const items = useMemo(() => PATCHES.map((p) => { const c = document.createElement('canvas'); c.width = 384; c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { p, c, t }; }), []);
  useEffect(() => { for (const it of items) { drawPatch(it.c.getContext('2d')!, it.p, picks, 384, 256); it.t.needsUpdate = true; } }, [items, picks]);
  return <group>{items.map(({ p, t }) => { const n = new THREE.Vector3(Math.sin(p.rotY), 0, Math.cos(p.rotY)), pos = new THREE.Vector3(...p.face).addScaledVector(n, 0.03);
    return <group key={p.id} position={pos} rotation-y={p.rotY}>
      <mesh><planeGeometry args={[2.4, 1.6]} /><meshStandardMaterial map={t} roughness={0.85} /></mesh>
      <mesh position={[0, 0, -0.02]}><planeGeometry args={[2.7, 1.9]} /><meshStandardMaterial color={solved.includes(p.id) ? '#c9a46a' : '#6b5446'} roughness={0.9} /></mesh>
    </group>; })}</group>;
}

/* ===================== çevre ===================== */
export function Ground() {
  const tex = useMemo(() => groundTex(), []);
  return <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow userData={{ noCast: true }}><planeGeometry args={[1200, 1200]} /><meshStandardMaterial color="#b7a37c" map={tex.map} bumpMap={tex.bump} bumpScale={0.2} roughness={1} /></mesh>
  </group>;
}
/** Çevre: düz damlı evler (yürünmez, uzakta) */
export function Town({ m }: { m: Mats }) {
  const geo = useMemo(() => { const r = rng(9), p: Parts = [], d: Parts = []; for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, dd0 = 34 + r() * 90, x = Math.cos(a) * dd0, z = Math.sin(a) * dd0; if (z > 0 && Math.abs(x) < 26 && z < 40) continue; const w = 6 + r() * 6, dd = 6 + r() * 5, n = r() < 0.55 ? 1 : 2, h = n * 3 + 0.4; slab(p, x - w / 2, x + w / 2, z - dd / 2, z + dd / 2, -0.3, h, 2.5);
      slab(p, x - w / 2 - 0.12, x + w / 2 + 0.12, z - dd / 2 - 0.12, z + dd / 2 + 0.12, h, h + 0.35, 1.5);
      for (let f = 0; f < n; f++) for (const s of [-1, 1]) { for (let u = -w / 2 + 1.3; u < w / 2 - 0.9; u += 2.1) { const q = new THREE.PlaneGeometry(0.8, 1.2); if (s < 0) q.rotateY(Math.PI); q.translate(x + u, f * 3 + 1.75, z + s * (dd / 2 + 0.02)); d.push(q); } for (let u = -dd / 2 + 1.3; u < dd / 2 - 0.9; u += 2.1) { const q = new THREE.PlaneGeometry(0.8, 1.2); q.rotateY((s * Math.PI) / 2); q.translate(x + s * (w / 2 + 0.02), f * 3 + 1.75, z + u); d.push(q); } } } return { p: merge(p), d: merge(d) }; }, []);
  return <group><mesh geometry={geo.p} material={m.stone} castShadow receiveShadow /><mesh geometry={geo.d} material={m.dark} /></group>;
}
export function Hills() {
  const list = useMemo(() => { const r = rng(41), out: { p: [number, number, number]; g: THREE.BufferGeometry }[] = [];
    for (let i = 0; i < 8; i++) { const a = Math.PI * (i / 4) + r() * 0.3, dd = 900 + r() * 400; out.push({ p: [Math.cos(a) * dd, -10, Math.sin(a) * dd], g: mountainGeo(420 + r() * 220, 140 + r() * 140, 60 + i, 2, '#8f8064') }); }
    return out; }, []);
  return <group userData={{ noCast: true }}>{list.map((mm, i) => <mesh key={i} geometry={mm.g} position={mm.p}><meshStandardMaterial vertexColors roughness={1} /></mesh>)}</group>;
}
