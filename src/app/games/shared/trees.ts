/** Yaprak kartlı ağaçlar: gövde + dallar + taç kümelerine dağılmış yaprak kartları (normaller taçtan dışarı bakar) */
import * as THREE from 'three';
import { rng } from './walkKit';
const { cos, sin, min, PI } = Math;
type P3 = [number, number, number];
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true, seed = 5) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, rng(seed)); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** Yaprak kümesi dokusu; sol alt köşe gövde için düz renk */
export function leafMat() {
  const t = canvasTex(256, 256, (g, r) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 330; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 104, x = 134 + cos(a) * d, y = 122 + sin(a) * d, v = 0.55 + r() * 0.6; g.fillStyle = `rgb(${min(255, 205 * v) | 0},${min(255, 215 * v) | 0},${min(255, 190 * v) | 0})`; g.beginPath(); g.ellipse(x, y, 10 + r() * 7, 4.5 + r() * 3, r() * 6.3, 0, 7); g.fill(); } g.fillStyle = '#ddd'; g.fillRect(0, 232, 24, 24); }, true, 21); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.95, alphaTest: 0.42, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; return m;
}

export interface TreeSpec { h: number; r: number; /** taç kümeleri: x,y,z, yatay ve dikey yarıçap */ blobs: [number, number, number, number, number][]; card: number; cols: string[]; bark?: string }
/** Büyük ağaç: eğik gövde, kümelere giden dallar, küme yüzeylerinde yaprak kartları. n: toplam kart */
export function makeTree(t: TreeSpec, n: number, seed: number) {
  const r = rng(seed), p: number[] = [], nn: number[] = [], uv: number[] = [], col: number[] = [], c = new THREE.Color(), V = (x: number, y: number, z: number, N: P3, u: number, v: number, h: string, l: number) => { p.push(x, y, z); nn.push(...N); uv.push(u, v); c.set(h).multiplyScalar(l); col.push(c.r, c.g, c.b); };
  const limb = (a: P3, b: P3, ra: number, rb: number, k: number) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new THREE.Vector3(1, 0, 0.01).cross(d).normalize(), q = s.clone().cross(d); for (let i = 0; i < k; i++) { const A = (i / k) * 2 * PI, B = ((i + 1) / k) * 2 * PI, P = (o: P3, w: number, e: number) => { const N: P3 = [s.x * cos(e) + q.x * sin(e), s.y * cos(e) + q.y * sin(e), s.z * cos(e) + q.z * sin(e)]; V(o[0] + N[0] * w, o[1] + N[1] * w, o[2] + N[2] * w, N, 0.04, 0.04, t.bark ?? '#7a6a54', 0.7 + 0.12 * cos(i * 2.3)); }; P(a, ra, A); P(b, rb, B); P(b, rb, A); P(a, ra, A); P(a, ra, B); P(b, rb, B); } };
  const k = n > 60 ? 8 : 5, lean = (r() - 0.5) * 0.5, top: P3 = [lean, t.h, (r() - 0.5) * 0.5]; limb([0, -0.2, 0], [lean * 0.3, t.h * 0.12, 0], t.r * 1.55, t.r * 1.05, k); limb([lean * 0.3, t.h * 0.1, 0], top, t.r * 1.05, t.r * 0.72, k);
  if (t.blobs.length > 1) for (const b of t.blobs) limb(top, [b[0] * 0.8, b[1], b[2] * 0.8], t.r * 0.5, t.r * 0.14, n > 60 ? 5 : 3);
  const A = t.blobs.map((b) => b[3] * b[4]), T = A.reduce((a, b) => a + b, 0), O = new THREE.Object3D(), v = new THREE.Vector3(), mid = t.blobs.reduce((a, b) => a + b[1], 0) / t.blobs.length, span = Math.max(...t.blobs.map((b) => b[1] + b[4])) - Math.min(...t.blobs.map((b) => b[1] - b[4]));
  t.blobs.forEach((b, j) => { const m = Math.max(3, Math.round((n * A[j]) / T)); for (let i = 0; i < m; i++) { const y = 1 - (2 * (i + 0.5)) / m, a = i * 2.39996 + j, q = Math.sqrt(1 - y * y), e = 0.66 + r() * 0.36, N: P3 = [cos(a) * q, y * 0.75 + 0.35, sin(a) * q]; O.position.set(b[0] + cos(a) * q * b[3] * e, b[1] + y * b[4] * e, b[2] + sin(a) * q * b[3] * e); O.rotation.set(r() * 3, r() * 6.3, r() * 3); O.scale.setScalar(t.card * (0.8 + r() * 0.5) * (n > 60 ? 1 : 1.7)); O.updateMatrix(); const l = 0.52 + 0.24 * e + 0.42 * ((O.position.y - mid) / span) + r() * 0.16, h = t.cols[Math.floor(r() * t.cols.length)];
    for (const [s, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(s, w, 0).multiplyScalar(0.75).applyMatrix4(O.matrix); V(v.x, v.y, v.z, N, 0.54 + s * 0.43, 0.53 + w * 0.43, h, l); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
/** Çınar/dut: yayvan, birkaç kümeli taç (~11 m) */
export const PLANE: TreeSpec = { h: 3.4, r: 0.27, card: 1.15, bark: '#94866c', cols: ['#5f7d3a', '#6c8a42', '#54733a', '#78924a'], blobs: [[0, 7.6, 0, 2.7, 2.2], [2.3, 6.3, 0.7, 2.1, 1.6], [-2.1, 6.5, 0.9, 2.1, 1.7], [0.4, 6.1, -2.3, 2.2, 1.6], [-0.7, 5.9, 2.4, 2.0, 1.5], [0.6, 9.3, 0.4, 1.8, 1.4]] };
/** Servi: dar, sivri, koyu */
export const CYPRESS: TreeSpec = { h: 1.2, r: 0.17, card: 0.66, bark: '#6d5a45', cols: ['#33502f', '#3b5a35', '#2c4729'], blobs: [[0, 4.3, 0, 0.98, 3.7], [0, 7.6, 0, 0.7, 3.6]] };
/** Çam: yüksek gövde, katlı taç */
export const PINE: TreeSpec = { h: 4.4, r: 0.2, card: 0.95, bark: '#7b5a41', cols: ['#48663a', '#3f5c36', '#557044'], blobs: [[0, 5.2, 0, 2.2, 1], [0.7, 6.9, 0.3, 1.9, 1], [-0.5, 8.3, -0.3, 1.5, 1], [0.1, 9.7, 0, 0.95, 1.1]] };
