/**
 * Terastan görülen yollar ve araçlar: gerçek yol çizgileri (galata-yollar.bin; Overture/OpenStreetMap, ODbL; scripts/galata_yol.py)
 * araziye oturan şeritlere çevrilir: ana yol ve cadde (kaldırım, bordür, şerit çizgisi), sokak, yaya yolu. Tek çizim çağrısı.
 * Araçlar temsilîdir; ana yol ve caddelerde yürür, sokaklarda park halindedir.
 */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { dunya } from './dunya';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isWater } from './panorama';
import { terrainY } from './Skyline';
import { kuleBekle } from './acilis';

export const ROADS_URL = `${import.meta.env.BASE_URL}galata-kulesi/galata-yollar.bin`;
interface Yol { k: number; p: [number, number][] }
const WIDTH = [16, 10.5, 6.6, 5.5];   // m, kaldırım dahil (tahmin): ana yol, cadde, sokak, yaya
export function parseRoads(buf: ArrayBuffer): Yol[] {
  const v = new DataView(buf), out: Yol[] = []; let o = 4;
  for (let i = v.getUint32(0, true); i > 0; i--) { const k = v.getUint8(o), n = v.getUint8(o + 1), p: [number, number][] = []; o += 2; for (let j = 0; j < n; j++, o += 4) p.push([v.getInt16(o, true) / 10, v.getInt16(o + 2, true) / 10]); out.push({ k, p }); }
  return out;
}
/** Dört sütunlu şerit dokusu (sütun = yol sınıfı); dikeyde 12 m'de bir tekrar eder */
function roadTexture() {
  const C = 128, H = 256, c = document.createElement('canvas'); c.width = C * 4; c.height = H; const g = c.getContext('2d')!; let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const zemin = (x: number, w: number, col: string, n = 260) => { g.fillStyle = col; g.fillRect(x, 0, w, H); for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.06)'; g.fillRect(x + r() * w, r() * H, 2 + r() * 3, 2 + r() * 5); } };
  const kaldirim = (x: number, w: number) => { zemin(x, w, '#b7b0a3', 40); g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 16) g.fillRect(x, y, w, 1); };
  [[13, '#5d5c5e'], [18, '#666467'], [16, '#77736f']].forEach(([k, col], i) => { const x = i * C; zemin(x, C, col as string); kaldirim(x, k as number); kaldirim(x + C - (k as number), k as number); g.fillStyle = '#d8d2c6'; g.fillRect(x + (k as number), 0, 2, H); g.fillRect(x + C - (k as number) - 2, 0, 2, H); });
  g.fillStyle = '#ece8dc'; g.fillRect(61, 0, 2, H); g.fillRect(65, 0, 2, H); for (const x of [38, 88]) for (let y = 0; y < H; y += 128) g.fillRect(x, y, 2, 70);   // ana yol: çift çizgi + kesik şeritler
  for (let y = 0; y < H; y += 128) g.fillRect(C + 63, y, 2.5, 66);                                                                                             // cadde: ortada kesik çizgi
  zemin(C * 3, C, '#b3aa9b'); g.fillStyle = 'rgba(70,60,50,.22)'; for (let y = 0; y < H; y += 16) { g.fillRect(C * 3, y, C, 1.5); for (let x = (y / 16) % 2 ? 0 : 10; x < C; x += 20) g.fillRect(C * 3 + x, y, 1.5, 16); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
/** Şerit ağı: uzun parçalar arazinin eğimine uysun diye en çok ADIM m'de bir bölünür; su üstüne gelen parça çizilmez (köprüler ayrı) */
export function buildRoads(list: Yol[], rMax: number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], ADIM = 22;
  // geniş yollar üstte: sınıf azaldıkça biraz yukarıda (kavşakta titreme olmasın)
  for (const { k, p } of list) {
    if (Math.hypot(...p[0]) > rMax) continue;
    const q: [number, number][] = [p[0]]; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / ADIM); for (let j = 1; j <= n; j++) q.push([ax + ((bx - ax) * j) / n, az + ((bz - az) * j) / n]); }
    const hw = WIDTH[k] / 2, lift = 0.75 - k * 0.09; let d = 0, prev = -1;
    q.forEach(([x, z], i) => {
      const [px, pz] = q[Math.max(0, i - 1)], [nx, nz] = q[Math.min(q.length - 1, i + 1)], L = Math.hypot(nx - px, nz - pz) || 1, ox = (-(nz - pz) / L) * hw, oz = ((nx - px) / L) * hw; if (i) d += Math.hypot(x - px, z - pz);
      if (isWater(x, z)) { prev = -1; return; }
      const b = pos.length / 3; for (const s of [-1, 1]) { const X = x + s * ox, Z = z + s * oz; pos.push(X, Math.max(terrainY(X, Z), terrainY(x, z)) + lift, Z); uv.push((k + (s < 0 ? 0.03 : 0.97)) / 4, d / 12); }
      if (prev >= 0) idx.push(prev, prev + 1, b + 1, prev, b + 1, b); prev = b;
    });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}
/** Otomobil: gövde (örnek rengi), cam kuşağı ve tekerler (koyu) */
function carGeometry() {
  const part = (w: number, h: number, l: number, y: number, z: number, c: string, taper = 1) => { const g = new THREE.BoxGeometry(w, h, l).toNonIndexed(), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * taper); p.setZ(i, p.getZ(i) * taper); } g.translate(0, y, z); g.computeVertexNormals(); const k = new THREE.Color(c), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  return mergeGeometries([part(1.8, 0.62, 4.3, 0.62, 0, '#ffffff', 0.96), part(1.62, 0.5, 2.3, 1.16, -0.1, '#2a3036', 0.78), part(1.3, 0.05, 1.7, 1.43, -0.1, '#ffffff'), ...[-1.35, 1.35].map((z) => part(1.84, 0.58, 0.62, 0.3, z, '#17181a'))]);
}
const CAR = ['#f2f2f0', '#d9dadb', '#1d1f22', '#6b6f74', '#8a1f22', '#26405e', '#e2a72e', '#f2f2f0', '#3a3d40', '#b9bcbf'];
function Cars({ roads, moving, parked }: { roads: Yol[]; moving: number; parked: number }) {
  const S = useMemo(() => {
    let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const dry = roads.filter(({ p }) => p.every(([x, z]) => !isWater(x, z)) && Math.hypot(...p[0]) < 1800), len = (p: [number, number][]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
    const big = dry.filter((y) => y.k <= 1 && len(y.p) > 60), small = dry.filter((y) => y.k === 2 && len(y.p) > 25), mesh = new THREE.InstancedMesh(carGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 }), moving + parked); mesh.frustumCulled = false;
    const run = Array.from({ length: big.length ? moving : 0 }, () => { const y = big[(r() * big.length) | 0]; return { p: y.p, L: len(y.p), o: r() * 1e4, v: 6 + r() * 7, dir: r() < 0.5 ? 1 : -1, lane: WIDTH[y.k] * (0.13 + (y.k ? 0 : r() < 0.5 ? 0 : 0.13)) }; });
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), up = THREE.Object3D.DEFAULT_UP;
    const put = (i: number, p: [number, number][], d: number, dir: number, off: number) => { let k = 1, a = p[0], b = p[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d > L && k < p.length - 1) { d -= L; k++; a = p[k - 1]; b = p[k]; L = Math.hypot(b[0] - a[0], b[1] - a[1]); } const f = Math.min(1, d / (L || 1)), dx = (b[0] - a[0]) / (L || 1), dz = (b[1] - a[1]) / (L || 1), x = a[0] + (b[0] - a[0]) * f - dz * off * dir, z = a[1] + (b[1] - a[1]) * f + dx * off * dir; M.compose(v.set(x, terrainY(x, z) + 0.75, z), q.setFromAxisAngle(up, Math.atan2(dx * dir, dz * dir)), one); mesh.setMatrixAt(i, M); };
    const c = new THREE.Color(); for (let i = 0; i < moving + parked; i++) mesh.setColorAt(i, c.set(CAR[(r() * CAR.length) | 0]));
    for (let i = 0; i < parked && small.length; i++) { const y = small[(Math.pow(r(), 1.6) * small.length) | 0]; put(moving + i, y.p, r() * len(y.p), r() < 0.5 ? 1 : -1, 1.75); }
    return { mesh, run, put };
  }, [roads, moving, parked]);
  useEffect(() => () => { S.mesh.geometry.dispose(); (S.mesh.material as THREE.Material).dispose(); S.mesh.dispose(); }, [S]);
  useFrame(({ clock }) => { if (!dunya.uzakAcik) return; const t = clock.elapsedTime; S.run.forEach((k, i) => { const d = (k.o + t * k.v) % k.L; S.put(i, k.p, k.dir > 0 ? d : k.L - d, k.dir, k.lane); }); S.mesh.instanceMatrix.needsUpdate = true; });
  return <primitive object={S.mesh} />;
}
let cache: Promise<ArrayBuffer> | null = null;
export default function Roads({ blocks }: { blocks: number }) {
  const [roads, setRoads] = useState<Yol[] | null>(null);
  useEffect(() => { let dead = false; (cache ??= kuleBekle().then(() => fetch(ROADS_URL)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })).then((b) => { if (!dead) setRoads(parseRoads(b)); }).catch(() => { cache = null; }); return () => { dead = true; }; }, []);
  const low = blocks < 1100, S = useMemo(() => (roads ? { geo: buildRoads(roads, low ? 1600 : 3000), mat: new THREE.MeshStandardMaterial({ map: roadTexture(), roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) } : null), [roads, low]);
  useEffect(() => () => { S?.geo.dispose(); S?.mat.map?.dispose(); S?.mat.dispose(); }, [S]);
  return S && roads ? <><mesh geometry={S.geo} material={S.mat} /><Cars roads={roads} moving={low ? 80 : 260} parked={low ? 200 : 900} /></> : null;
}
