/**
 * Balıklıgöl — ağaçlar. Taç, koyu ve kapalı bir çekirdek ile yüzeyine dağılan küçük yaprak dallarından oluşur:
 * çekirdek dal uçlarını ve boşlukları gizler, yaprak dalları kenarı seyrekleştirir. Uzak sürümde yalnız dal sayısı azalır.
 */
import * as THREE from 'three';
import { rng } from '../shared/walkKit';
const { cos, sin, min, max, sqrt, PI, hypot } = Math;
type P3 = [number, number, number];
/** Doku 2×2 göz: 0 geniş yapraklı dal, 1 iğne yapraklı dal, 2 sık yaprak örtüsü (çekirdek), 3 kabuk */
const PX = 1024, CELL = PX / 2;
export function leafMaterial() {
  const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d')!, r = rng(21), shade = (v: number, k = 1) => `rgb(${min(255, 208 * v) | 0},${min(255, 216 * v) | 0},${min(255, 188 * v * k) | 0})`;
  const cell = (i: number, f: () => void) => { g.save(); g.beginPath(); g.rect((i % 2) * CELL, (i >> 1) * CELL, CELL, CELL); g.clip(); g.translate((i % 2) * CELL + CELL / 2, (i >> 1) * CELL + CELL / 2); f(); g.restore(); };
  const leaf = (x: number, y: number, a: number, l: number, w: number, v: number) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = shade(v); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -w, l, 0); g.quadraticCurveTo(l * 0.45, w, 0, 0); g.fill(); g.strokeStyle = shade(v * 0.72); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore(); };
  // geniş yapraklı dal: ortadan çevreye uzanan ince sürgünler, iki yanında yapraklar
  cell(0, () => { for (let b = 0; b < 15; b++) { const a = (b / 15) * 2 * PI + (r() - 0.5) * 0.5, L = 105 + r() * 105, bend = (r() - 0.5) * 0.7; g.strokeStyle = '#6d6650'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * L * 0.9, sin(a) * L * 0.9); g.stroke(); for (let i = 1; i < 13; i++) { const t = i / 12, q = a + bend * t * t, x = cos(q) * L * t, y = sin(q) * L * t; for (const e of [-1, 1]) leaf(x, y, q + e * (0.65 + r() * 0.5), 34 + r() * 20, 11 + r() * 5, 0.6 + r() * 0.55); } leaf(cos(a + bend) * L * 0.96, sin(a + bend) * L * 0.96, a + bend, 34, 11, 1.05); } });
  // iğne yapraklı dal
  cell(1, () => { for (let b = 0; b < 26; b++) { const a = (b / 26) * 2 * PI + (r() - 0.5) * 0.4, L = 90 + r() * 135; for (let i = 0; i < 20; i++) { const t = i / 20, x = cos(a) * L * t, y = sin(a) * L * t; for (const e of [-1, 1]) { g.strokeStyle = shade(0.5 + r() * 0.6); g.lineWidth = 5; g.lineCap = 'round'; const q = a + e * (0.35 + r() * 0.45), l = 20 + r() * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(q) * l, y + sin(q) * l); g.stroke(); } } } });
  cell(2, () => { g.fillStyle = shade(0.34); g.fillRect(-CELL / 2, -CELL / 2, CELL, CELL); for (let i = 0; i < 1500; i++) leaf((r() - 0.5) * CELL * 1.1, (r() - 0.5) * CELL * 1.1, r() * 6.3, 26 + r() * 16, 9 + r() * 4, 0.36 + (i / 1500) * 0.4 + r() * 0.2); });
  cell(3, () => { g.fillStyle = '#d2cdc2'; g.fillRect(-CELL / 2, -CELL / 2, CELL, CELL); for (let i = 0; i < 260; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(70,60,48,.28)' : v < 0.8 ? 'rgba(255,250,236,.3)' : 'rgba(110,120,84,.22)'; g.beginPath(); g.ellipse((r() - 0.5) * CELL, (r() - 0.5) * CELL, 3 + r() * 13, 14 + r() * 54, (r() - 0.5) * 0.25, 0, 7); g.fill(); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.92, alphaTest: 0.4, side: THREE.DoubleSide });
  // iki yüzde de taçtan dışa bakan normal; uzakta küçülen dokuda yaprak alanı korunur
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <alphatest_fragment>', `vec2 lx = dFdx(vMapUv)*${PX}., ly = dFdy(vMapUv)*${PX}.; diffuseColor.a *= 1. + .28*max(0., .5*log2(max(dot(lx,lx), dot(ly,ly))));\n#include <alphatest_fragment>`); };
  m.customProgramCacheKey = () => 'urfa-yaprak'; return m;
}
/** n: yaprak dalı sayısı; core: çekirdek inceliği (0 kaba, 1 ince, -1 yok) */
export interface Detail { n: number; core: -1 | 0 | 1; grow?: number }
export interface Kind {
  /** gövde yüksekliği ve yarıçapı */ h: number; r: number;
  /** taç kümeleri: x,y,z, yatay ve dikey yarıçap */ blobs?: [number, number, number, number, number][];
  /** ya da dönel taç: [yarıçap, y] */ cone?: [number, number][];
  card: number; cols: string[]; bark: string; needle?: boolean;
}
export function growTree(t: Kind, d: Detail, seed: number) {
  const r = rng(seed), p: number[] = [], nn: number[] = [], uv: number[] = [], col: number[] = [], c = new THREE.Color();
  const V = (q: P3, N: P3, u: number, v: number, h: string, l: number) => { p.push(...q); nn.push(...N); uv.push(u, v); c.set(h).multiplyScalar(l); col.push(c.r, c.g, c.b); };
  // göz içi uv (canvas'ta y aşağı, dokuda yukarı)
  const U = (i: number, a: number, b: number): [number, number] => [((i % 2) + 0.02 + a * 0.96) / 2, 1 - ((i >> 1) + 0.02 + (1 - b) * 0.96) / 2];
  const tube = (pts: P3[], rad: number[], k: number) => { const ring = pts.map((q, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], w = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new THREE.Vector3(1, 0, 0.01).cross(w).normalize(), e = s.clone().cross(w); return Array.from({ length: k + 1 }, (_, j) => { const f = (j / k) * 2 * PI, N: P3 = [s.x * cos(f) + e.x * sin(f), s.y * cos(f) + e.y * sin(f), s.z * cos(f) + e.z * sin(f)]; return { N, q: [q[0] + N[0] * rad[i], q[1] + N[1] * rad[i], q[2] + N[2] * rad[i]] as P3 }; }); });
    for (let i = 1; i < pts.length; i++) for (let j = 0; j < k; j++) for (const [a, b] of [[i - 1, j], [i, j + 1], [i, j], [i - 1, j], [i - 1, j + 1], [i, j + 1]]) { const o = ring[a][b]; V(o.q, o.N, ...U(3, b / k, a % 2), t.bark, 0.92); } };
  const fine = d.core === 1, k = fine ? 9 : 5, lx = (r() - 0.5) * 0.35, lz = (r() - 0.5) * 0.35, top: P3 = [lx, t.h, lz];
  tube([[0, -0.25, 0], [0, 0.12, 0], [lx * 0.15, t.h * 0.2, lz * 0.15], [lx * 0.7, t.h * 0.62, lz * 0.4], top], [1.75, 1.35, 1.02, 0.86, 0.74].map((q) => q * t.r), k);
  const X = new THREE.Vector3(), O = new THREE.Object3D(), Z = new THREE.Vector3(0, 0, 1), J = new THREE.Vector3(), cell = t.needle ? 1 : 0;
  const card = (at: P3, N: P3, s: number, l: number, up = 0) => { J.set(N[0] + (r() - 0.5) * 1.5, N[1] + (r() - 0.5) * 1.5 + up, N[2] + (r() - 0.5) * 1.5).normalize(); O.position.set(...at); O.quaternion.setFromUnitVectors(Z, J); O.rotateZ(r() * 6.3); O.scale.setScalar(s * 0.5 * (0.78 + r() * 0.44) * (d.grow ?? 1)); O.updateMatrix(); const h = t.cols[Math.floor(r() * t.cols.length)], w = max(0.05, N[1] + 0.35), L = hypot(N[0], w, N[2]), M: P3 = [N[0] / L, w / L, N[2] / L];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { X.set(a, b, 0).applyMatrix4(O.matrix); V([X.x, X.y, X.z], M, ...U(cell, (a + 1) / 2, (b + 1) / 2), h, l); } };
  if (t.blobs) {
    const lo = min(...t.blobs.map((b) => b[1] - b[4])), hi = max(...t.blobs.map((b) => b[1] + b[4])), hgt = (y: number) => (y - lo) / (hi - lo);
    // ana dallar kümelerin içinde biter
    if (t.h > 0.5) for (const b of t.blobs) { const e: P3 = [b[0] * 0.75, b[1] - b[4] * 0.15, b[2] * 0.75], m: P3 = [lx + (e[0] - lx) * 0.42, t.h + (e[1] - t.h) * 0.6, lz + (e[2] - lz) * 0.42]; tube([[lx * 0.95, t.h - 0.15, lz * 0.95], m, e], [0.55, 0.36, 0.16].map((q) => q * t.r), fine ? 6 : 3); }
    const A = t.blobs.map((b) => b[3] * (b[3] + b[4])), T = A.reduce((a, b) => a + b, 0);
    if (d.core >= 0) for (const b of t.blobs) { const g = new THREE.IcosahedronGeometry(1, d.core), a = g.attributes.position; for (let i = 0; i < a.count; i++) { // doku, üçgenin baktığı eksenden düz yansıtılır (dikişte uzamaz)
        const k0 = i - (i % 3), ax = [0, 1, 2].map((j) => Math.abs(a.getComponent(k0, j) + a.getComponent(k0 + 1, j) + a.getComponent(k0 + 2, j))), D = ax.indexOf(max(...ax)), f = a.getComponent(i, D === 0 ? 2 : 0), h = a.getComponent(i, D === 1 ? 2 : 1), x = a.getX(i), y = a.getY(i), z = a.getZ(i), q = 0.8 + 0.09 * sin(x * 5 + b[0] * 3) * cos(z * 4.3 + b[1]) + 0.05 * sin(y * 7), yy = b[1] + y * b[4] * q; V([b[0] + x * b[3] * q, yy, b[2] + z * b[3] * q], [x, y * 0.7 + 0.25, z], ...U(2, (f + 1) / 2, (h + 1) / 2), t.cols[0], 0.6 + 0.4 * hgt(yy)); } g.dispose(); }
    t.blobs.forEach((b, j) => { const m = max(3, Math.round((d.n * A[j]) / T)); for (let i = 0; i < m; i++) { const y = 1 - (2 * (i + 0.5)) / m, a = i * 2.39996 + j, q = sqrt(1 - y * y), e = 0.78 + r() * 0.3, x = cos(a) * q, z = sin(a) * q, P: P3 = [b[0] + x * b[3] * e, b[1] + y * b[4] * e, b[2] + z * b[3] * e]; if (t.blobs!.some((o, i2) => i2 !== j && ((P[0] - o[0]) / o[3]) ** 2 + ((P[1] - o[1]) / o[4]) ** 2 + ((P[2] - o[2]) / o[3]) ** 2 < 0.5)) continue; card(P, [x, y, z], t.card, 0.62 + 0.34 * hgt(P[1]) + (e - 0.8) * 0.5 + r() * 0.14); } });
  }
  if (t.cone) {
    const C = t.cone, y0 = C[0][1], y1 = C[C.length - 1][1], R = (y: number) => { let i = 1; while (i < C.length - 1 && C[i][1] < y) i++; const [a, b] = [C[i - 1], C[i]], q = min(1, max(0, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * q; };
    if (d.core >= 0) { const S = fine ? 12 : 6, H = C.length - 1; for (let i = 0; i < H; i++) for (let j = 0; j < S; j++) for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const [q, y] = C[i + a], f = ((j + b) / S) * 2 * PI, w = 0.8 + 0.06 * sin(f * 3 + y * 2.1); V([cos(f) * q * w, y, sin(f) * q * w], [cos(f) * 0.95, 0.3, sin(f) * 0.95], ...U(2, ((j + b) / S), ((i + a) % 2)), t.cols[0], 0.55 + 0.4 * ((y - y0) / (y1 - y0))); } }
    // yüzey alanına göre dağıt
    const N = 60, W: number[] = []; let S = 0; for (let i = 0; i < N; i++) { S += R(y0 + ((i + 0.5) / N) * (y1 - y0)) + 0.08; W.push(S); }
    for (let i = 0; i < d.n; i++) { const w = ((i + r()) / d.n) * S; let q = 0; while (W[q] < w) q++; const y = y0 + ((q + r()) / N) * (y1 - y0), a = i * 2.39996, e = 0.84 + r() * 0.26, o = R(y) * e; card([cos(a) * o, y, sin(a) * o], [cos(a) * 0.95, 0.3, sin(a) * 0.95], t.card, 0.58 + 0.34 * ((y - y0) / (y1 - y0)) + (e - 0.84) * 0.6 + r() * 0.14); }
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', p, 3], ['normal', nn, 3], ['uv', uv, 2], ['color', col, 3]] as [string, number[], number][]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); return g;
}
/** Çınar/dut: yayvan, çok kümeli taç (~10,5 m) */
export const CINAR: Kind = { h: 3.3, r: 0.27, card: 1.25, bark: '#a39780', cols: ['#5b7638', '#67833f', '#527033', '#748c48', '#7d9350'], blobs: [[0, 7.2, 0, 2.6, 2.1], [2.2, 6.0, 0.7, 1.95, 1.5], [-2.0, 6.3, 1.0, 2.0, 1.55], [0.5, 5.7, -2.2, 2.05, 1.45], [-0.9, 5.4, 2.2, 1.8, 1.3], [1.4, 5.5, 2.1, 1.6, 1.25], [-1.9, 5.5, -1.4, 1.7, 1.3], [0.5, 8.7, 0.3, 1.75, 1.45]] };
/** Servi: mekik biçimli, sivri, koyu (~11,5 m) */
export const SERVI: Kind = { h: 1.6, r: 0.16, card: 0.72, needle: true, bark: '#7a6856', cols: ['#2f4a2c', '#375533', '#294426', '#3f5e39'], cone: [[0.12, 0.55], [0.62, 1.1], [0.95, 2.3], [1.08, 3.8], [1.02, 5.6], [0.86, 7.4], [0.6, 9.2], [0.3, 10.7], [0.03, 11.7]] };
/** Çam: alttan geniş, kat kat daralan taç (~11 m) */
export const CAM: Kind = { h: 3.2, r: 0.2, card: 1.05, needle: true, bark: '#7f6048', cols: ['#40603a', '#385634', '#4a6b41', '#547449'], cone: [[0.3, 2.3], [2.35, 2.7], [2.0, 3.9], [1.55, 4.7], [2.0, 5.0], [1.6, 6.1], [1.1, 6.9], [1.5, 7.2], [1.05, 8.3], [0.7, 9.0], [0.9, 9.25], [0.45, 10.3], [0.03, 11.3]] };
