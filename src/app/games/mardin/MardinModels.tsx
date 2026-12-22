/**
 * Mardin — malzemeler ve sahne parçaları: medrese ile alt evler (yapi.ts), dilimli kubbeler, gerçek yükseklik verisinden arazi ve uydu
 * zemini, kale kayalığı, drone taramasından aşağı kent. Ölçü ve kaynaklar: docs/MARDIN.md.
 */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ScanModel } from '../shared/ScanModel';
import { Buf } from '../shared/archgeo';
import { dec, n2, rng, sample, sm } from '../shared/grid';
import { Inst, axis, gridMesh, tri } from '../shared/stonekit';
import { CYPRESS, leafMat, makeTree, type TreeSpec } from '../shared/trees';
import veri from './arazi.json';
import { BEDS, DOMES } from './site';
import { TOWN, TOWN_H } from './town.data';
import { KAPILAR, asagi, bufs, cevre, medrese } from './yapi';

const { abs, min, hypot, sin, PI } = Math;
export const SUN_DIR = new THREE.Vector3(0.42, 0.62, 0.66).normalize();
const FILES = ['mardin/kesme', 'mardin/dos', 'kyzikos/mermer', 'diyarbakir/kaya', 'diyarbakir/toprak', 'mardin/uydu-genis', 'mardin/uydu-yakin'] as const;
function tuval(key: 'gecme' | 'rumi') {   // oyma: açık yüzey, koyu zemin (yazı taklidi değil, yalnız bezeme)
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!; g.fillStyle = '#7d6440'; g.fillRect(0, 0, N, N);
  const cizim = (f: () => void) => { for (const [o, w, col] of [[5, 26, '#4c3a22'], [0, 24, '#e3cb9b'], [-3, 9, '#f3e2ba']] as const) { g.save(); g.translate(o, o); g.lineWidth = w; g.strokeStyle = g.fillStyle = col; g.lineCap = 'round'; f(); g.restore(); } };
  const tekrar = (f: () => void) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { g.save(); g.translate(i * N, j * N); f(); g.restore(); } };
  if (key === 'gecme') cizim(() => tekrar(() => { const m = N / 2; for (let k = 0; k < 8; k++) { const a = (k * PI) / 4, b = a + (3 * PI) / 4; g.beginPath(); g.moveTo(m + Math.cos(a) * m, m + sin(a) * m); g.lineTo(m + Math.cos(b) * m, m + sin(b) * m); g.stroke(); } g.beginPath(); g.arc(0, 0, m * 0.36, 0, 7); g.stroke(); }));
  else cizim(() => tekrar(() => { g.beginPath(); for (let i = 0; i <= 64; i++) { const x = (i / 64) * N, y = N / 2 + sin((i / 64) * 2 * PI) * N * 0.3; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); for (const [x, y, s] of [[N * 0.25, N * 0.42, 1], [N * 0.75, N * 0.58, -1]] as const) { g.beginPath(); g.arc(x, y, N * 0.13, s > 0 ? 0 : PI, s > 0 ? PI * 1.6 : PI * 2.6); g.stroke(); for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * N * 0.12, y - s * N * 0.22, N * 0.035, N * 0.1, k * 0.7, 0, 7); g.fill(); } } g.beginPath(); g.moveTo(0, 14); g.lineTo(N, 14); g.moveTo(0, N - 14); g.lineTo(N, N - 14); g.stroke(); }));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
export function useMats() {
  const T = useLoader(THREE.TextureLoader, FILES.map((n) => `/${n}.webp`));
  return useMemo(() => {
    const [kesme, dos, mermer, kaya, toprak, genis, yakin] = T.map((x, i) => { x.wrapS = x.wrapT = i > 4 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; x.anisotropy = 8; x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; });
    const C = (r: number, g: number, b: number) => new THREE.Color(r, g, b), S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), oy = (k: 'gecme' | 'rumi') => { const map = tuval(k); return S({ map, bumpMap: map, bumpScale: 3, color: C(1.02, 0.95, 0.86) }); };
    return { dis: tri({ color: C(1.03, 0.98, 0.93) }, kesme, 3.2, 0.3), ic: tri({ color: C(1.02, 0.96, 0.86) }, kesme, 3.2, 0.22, 0.45), kubbeIc: tri({ color: C(1.02, 0.95, 0.84), side: THREE.DoubleSide }, mermer, 3, 0.25, 0.5), dos: tri({ color: C(1.02, 0.97, 0.88) }, dos, 3, 0.35), kubbe: tri({ color: C(0.98, 0.9, 0.78) }, mermer, 2.4, 0.5, 0.25), ev: tri({ vertexColors: true }, kesme, 3.6, 0.35),
      oyma: oy('gecme'), oyma2: oy('rumi'), demir: S({ color: '#2c2a28', roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide }), koyu: S({ color: '#241d17', roughness: 0.55 }), ahsap: S({ color: '#5b3d24' }), toprak: tri({ color: C(0.95, 0.85, 0.75) }, toprak, 2.2, 0.4), su: S({ color: '#4d6b68', roughness: 0.06, metalness: 0.2 }), yesil: S({ color: '#1f5a3a', roughness: 0.75 }),
      arazi: tri({ vertexColors: true, roughness: 1 }, kaya, 7, 0.5, 0.3), genis: S({ map: genis, roughness: 1, color: C(0.8, 0.77, 0.72) }), yakin: S({ map: yakin, roughness: 1, color: C(0.62, 0.57, 0.5) }) };
  }, [T]);
}
export type Mats = ReturnType<typeof useMats>;

/* ===================== kubbeler ===================== */
const merge = (p: THREE.BufferGeometry[]) => mergeGeometries(p.map((g) => (g.index ? g.toNonIndexed() : g)))!;
/** Soğan biçimli dilimli kubbe (yükseklik ≈ 1,26 r) */
function flutedDome(r: number, ribs: number) { const prof: [number, number][] = [[1, 0], [1.03, 0.16], [1.02, 0.34], [0.97, 0.54], [0.87, 0.74], [0.73, 0.92], [0.55, 1.07], [0.34, 1.18], [0.14, 1.24], [0.001, 1.26]];
  const g = new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a * r, b * r)), ribs * 8), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), f = min(1, y / r / 0.12) * min(1, (1.26 - y / r) * 4), k = 1 + 0.1 * f * (abs(sin((a * ribs) / 2)) ** 0.5 - 0.78); p.setXYZ(i, x * k, y, z * k); }
  g.computeVertexNormals(); return g; }
function pointed(w: number, h: number) { const s = new THREE.Shape(), r = w / 2, sp = h - r * 1.15; s.moveTo(-r, 0); s.lineTo(-r, sp); s.quadraticCurveTo(-r, sp + r * 0.95, 0, h); s.quadraticCurveTo(r, sp + r * 0.95, r, sp); s.lineTo(r, 0); s.closePath(); return s; }
function drumNiches(r: number, h: number, n: number) { const w = (PI * 2 * r) / n, back: THREE.BufferGeometry[] = [], rim: THREE.BufferGeometry[] = []; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, o = pointed(w * 0.94, h * 0.96), q = pointed(w * 0.6, h * 0.78), b = new THREE.ShapeGeometry(q, 6); b.translate(0, h * 0.04, r + 0.012); b.rotateY(a); back.push(b); o.holes.push(new THREE.Path(q.getPoints(6).map((v) => new THREE.Vector2(v.x, v.y + h * 0.04)))); const e = new THREE.ExtrudeGeometry(o, { depth: 0.13, bevelEnabled: false, curveSegments: 6 }); e.translate(0, 0, r - 0.01); e.rotateY(a); rim.push(e); } return { back: merge(back), rim: merge(rim) }; }
export function Kubbeler({ m }: { m: Mats }) {
  const L = useMemo(() => DOMES.map((d) => { const n = d.id === 'dogu' ? 30 : 28, R = d.r + 0.16, drum = new THREE.CylinderGeometry(R, R, 1.15, 96, 1, true); drum.translate(0, 1, 0); const lip = new THREE.LatheGeometry([[R, 1.5], [R + 0.12, 1.53], [R + 0.2, 1.67], [d.r - 0.1, 1.69]].map(([x, y]) => new THREE.Vector2(x, y)), 96); const dm = flutedDome(d.r + 0.1, n); dm.translate(0, 1.66, 0); const q = drumNiches(R, 1.05, n); q.rim.translate(0, 0.5, 0); q.back.translate(0, 0.5, 0);
    const top = 1.66 + (d.r + 0.1) * 1.26, fin = new THREE.LatheGeometry([[0.12, 0], [0.05, 0.15], [0.16, 0.32], [0.04, 0.5], [0.1, 0.64], [0.025, 0.8], [0.02, 1.1]].map(([a, b]) => new THREE.Vector2(a, b)), 12), ay = new THREE.TorusGeometry(0.17, 0.03, 6, 18, PI * 1.55); ay.rotateZ(PI * 0.72); ay.translate(0, 1.27, 0); const f = merge([fin, ay]); f.translate(0, top - 0.06, 0); return { d, taş: merge([drum, lip, dm, q.rim]), back: q.back, f }; }), []);
  return <group>{L.map((o) => <group key={o.d.id} position={[o.d.x, o.d.roof, o.d.z]}><mesh geometry={o.taş} material={m.kubbe} /><mesh geometry={o.back} material={m.dos} /><mesh geometry={o.f} material={m.demir} /></group>)}</group>;
}

/* ===================== arazi ===================== */
const UZAK = dec(veri.uzak, 10), ORTA = dec(veri.orta, 10), NEAR = 270, KENT = { dx: 0, dy: -2, dz: -4 };
function kentZemin(x: number, z: number) { const u = ((x - KENT.dx - TOWN.x[0]) / (TOWN.x[1] - TOWN.x[0])) * (TOWN.nx - 1), v = ((z - KENT.dz - TOWN.z[0]) / (TOWN.z[1] - TOWN.z[0])) * (TOWN.nz - 1); if (u < 0 || v < 0 || u > TOWN.nx - 1 || v > TOWN.nz - 1) return null; const i = min(TOWN.nx - 2, u | 0), j = min(TOWN.nz - 2, v | 0), f = u - i, g = v - j, H = TOWN_H; return (H[j][i] * (1 - f) + H[j][i + 1] * f) * (1 - g) + (H[j + 1][i] * (1 - f) + H[j + 1][i + 1] * f) * g + KENT.dy; }
/** Arazi: gerçek yükseklik; kale altında kayalık dikleşir; taramanın ve yapıların altında alçalır */
export function zemin(x: number, z: number): number {
  let h = sample(ORTA, x, z); if (hypot(x, z) < 420) { const t = (h - 34) / 33; if (t > 0 && t < 1.05 && z < -50) h = 34 + 33 * (0.25 * t + 0.75 * sm(0.38, 0.8, t)); const k = sm(26, 40, h) * sm(69, 60, h) * (z < -50 ? 1 : 0); h += k * (n2(x / 9, z / 6) * 2.6 + n2(x / 3.7, z / 3) * 1.1) + n2(x / 14, z / 14) * 0.5; }
  const q = kentZemin(x, z); if (q !== null && z > 52) h = min(h, q - 1.6);
  if (x > -31 && x < 41) { if (z > 10.5 && z < 38) h = min(h, z > 28.5 ? -10.1 : z > 18.2 ? -6.4 : -2.6); }
  return h;
}
const ALAN = [[-19.6, 33.7, -14.3, 11.8], [-24, 36, 11.3, 29], [-46, 60, 29, 37]] as const;
const icinde = (x: number, z: number) => ALAN.some(([a, b, c, d]) => x > a + 0.5 && x < b - 0.5 && z > c + 0.5 && z < d - 0.5);
export function Arazi({ m, low }: { m: Mats; low: boolean }) {
  const G = useMemo(() => {
    const U = (x: number, z: number): [number, number] => [x / 40000 + 0.5, 0.5 - z / 40000], V = (x: number, z: number): [number, number] => [x / 3600 + 0.5, 0.5 - z / 3600];
    const far = gridMesh(axis(UZAK, UZAK.x0), axis(UZAK, UZAK.z0), (x, z) => sample(UZAK, x, z) - (abs(x) < 2100 && abs(z) < 2100 ? 14 : 0), (x, z) => abs(x) < 1600 && abs(z) < 1600, U), mid = gridMesh(axis(ORTA, ORTA.x0), axis(ORTA, ORTA.z0), zemin, (x, z) => abs(x) < NEAR && abs(z) < NEAR, V);
    const st = low ? 5 : 2.5, ax = (b: number[]) => { const s = new Set<number>(); for (let v = -NEAR; v <= NEAR; v += st) s.add(v); for (const v of b) { for (const o of [0.3, 0.9]) { s.add(v + o); s.add(v - o); } } return [...s].sort((a, c) => a - c).filter((v, i, A) => !i || v - A[i - 1] > 0.05); };
    const xs = ax([-46, -24, -19.6, 33.7, 36, 60]), zs = ax([-14.3, 11.3, 29, 37]), near = gridMesh(xs, zs, (x, z) => (icinde(x, z) ? -20 : zemin(x, z)), (x, z) => icinde(x, z), () => [0, 0]);
    const p = near.attributes.position, n = near.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), dik = sm(0.86, 0.62, n.getY(i)), g = 0.5 + 0.5 * n2(x / 17, z / 13), o = sm(0.55, 0.8, g) * (1 - dik), k = 0.92 + 0.16 * n2(x / 5, z / 5); c[i * 3] = (1.42 - 0.02 * dik - 0.3 * o) * k; c[i * 3 + 1] = (1.16 - 0.04 * dik - 0.08 * o) * k; c[i * 3 + 2] = (0.82 + 0.02 * dik - 0.22 * o) * k; } near.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return { far, mid, near };
  }, [low]);
  return <group><mesh geometry={G.near} material={m.arazi} /><group userData={{ noCast: true }}><mesh geometry={G.mid} material={m.yakin} /><mesh geometry={G.far} material={m.genis} /></group></group>;
}
/** Kale: kayalığın üst kenarındaki yıkık sur ve burç (temsilî biçim, gerçek yer ve yükseklik) */
export function Kale({ m }: { m: Mats }) {
  const g = useMemo(() => { const b = new Buf(), r = rng(9); let p: [number, number, number] | null = null;
    for (let x = -210; x <= 230; x += 7) { let z = -90; while (z > -230 && zemin(x, z) < 62) z -= 1.5; if (z <= -230) { p = null; continue; } z -= 2; const y = zemin(x, z), q: [number, number, number] = [x, z, y]; if (p && r() > 0.12) { const L = hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, n = 3; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, h = 5.5 + r() * 2.2; b.box(p[0] + ux * L * t, p[1] + uz * L * t, min(p[2], y) - 5, h + 5, L / n / 2 + 0.05, 0.9, ux, uz); } } if (Math.round(x / 7) % 9 === 2) { b.lathe(x, z, [[4.6, y - 7], [4.1, y + 4], [4, y + 8 + r() * 3], [3.1, y + 8 + r() * 3], [3.1, y + 4]], 18); } p = q; }
    return b.geo(); }, []);
  return <mesh geometry={g} material={m.dis} />;
}
/** Gerçek Mardin'in drone taraması: aşağı kent */
export function AsagiKent({ low }: { low: boolean }) { return <group userData={{ noCast: true }} position={[KENT.dx, KENT.dy, KENT.dz]}><ScanModel name={low ? 'mardin-kent-mobil' : 'mardin-kent'}>{(q) => <mesh geometry={q.geo} material={q.mat} />}</ScanModel></group>; }

/* ===================== yapı ===================== */
const CALI: TreeSpec = { h: 0.2, r: 0.04, card: 0.3, cols: ['#7d9a58', '#8fa865', '#708c4e'], blobs: [[0, 0.45, 0, 0.42, 0.34]] };
const FIDAN: TreeSpec = { h: 0.25, r: 0.05, card: 0.3, bark: '#6d5a45', cols: ['#56774a', '#648656'], blobs: [[0, 1.05, 0, 0.3, 0.85]] };
/** Kubbe içi: komşu yüzler tek yüzey gibi gölgelensin */
const yumusak = (g: THREE.BufferGeometry) => { g.deleteAttribute('normal'); g.deleteAttribute('uv'); const q = mergeVertices(g, 1e-3); q.computeVertexNormals(); return q; };
export function Yapi({ m, low }: { m: Mats; low: boolean }) {
  const G = useMemo(() => { const b = bufs(); medrese(b); asagi(b); cevre(b, zemin, low); return (Object.keys(b) as (keyof typeof b)[]).filter((k) => !b[k].empty).map((k) => ({ k, g: k === 'kubbeIc' ? yumusak(b[k].geo()) : b[k].geo() })); }, [low]);
  const bitki = useMemo(() => { const r = rng(5), mat = leafMat(), cali: { p: [number, number, number]; s: [number, number, number]; r: [number, number, number] }[] = [], fidan: typeof cali = [], servi: typeof cali = []; const put = (L: typeof cali, x: number, y: number, z: number, s: number) => L.push({ p: [x, y, z], s: [s, s * (0.9 + r() * 0.3), s], r: [0, r() * 6.3, 0] });
    for (const q of BEDS) for (let i = 0; i < 14; i++) { const x = q.x0 + 0.6 + r() * (q.x1 - q.x0 - 1.2), z = q.z0 + 0.6 + r() * (q.z1 - q.z0 - 1.2); put(i < 3 ? fidan : cali, x, 0.13, z, i < 3 ? 0.42 + r() * 0.2 : 0.4 + r() * 0.35); }
    for (let i = 0; i < 260; i++) { const x = -200 + r() * 400, z = -120 + r() * 150; if (x > -50 && x < 62 && z > -20) continue; put(cali, x, zemin(x, z) - 0.05, z, 1.2 + r() * 1.8); }
    for (const [x, z] of [[-28, 5], [-41, -14], [41, 8], [47, -12], [-14, -20], [8, -21], [26, -19], [-62, 20], [70, 16]]) put(servi, x, zemin(x, z) - 0.2, z, 0.62 + r() * 0.35);
    return { mat, cali, fidan, servi, g: [makeTree(CALI, 26, 3), makeTree(FIDAN, 40, 4), makeTree(CYPRESS, low ? 90 : 220, 6)] as const }; }, [low]);
  return <group>{G.map(({ k, g }) => <mesh key={k} geometry={g} material={m[k]} />)}<Inst geo={bitki.g[0]} mat={bitki.mat} list={bitki.cali} /><Inst geo={bitki.g[1]} mat={bitki.mat} list={bitki.fidan} /><Inst geo={bitki.g[2]} mat={bitki.mat} list={bitki.servi} /></group>;
}
/** Evlerin cephelerinde gerçek Mardin ahşap kapısının taraması */
export function Kapilar({ m }: { m: Mats }) {
  const frame = useMemo(() => { const b = new Buf(); for (const s of [-1, 1]) b.box(s * 1.32, 0.23, 0, 2.95, 0.18, 0.23); b.box(0, 0.23, 2.88, 0.36, 1.5, 0.23, 1, 0, 5, true); b.box(0, 0.28, 3.2, 0.12, 1.62, 0.28, 1, 0, 5, true); return b.geo(); }, []);
  return <ScanModel name="kapi">{(q) => <>{KAPILAR.map((p, i) => <group key={i} position={[p[0], p[1] - 0.02, p[2] + 0.02]}><mesh geometry={q.geo} material={q.mat} /><mesh geometry={frame} material={m.dis} /></group>)}</>}</ScanModel>;
}
/** Yükseldikçe ovanın pusu açılır */
export function Haze({ far }: { far: (y: number) => number }) {
  const ref = useRef<THREE.Fog>(null);
  useFrame(({ camera }) => { const f = ref.current; if (!f) return; const want = far(camera.position.y); f.far += (want - f.far) * 0.05; f.near = f.far * 0.05; });
  return <fog ref={ref} attach="fog" args={['#dcdcd2', 100, 2600]} />;
}
