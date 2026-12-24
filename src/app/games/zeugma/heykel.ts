/** Heykeller: yumuşak birleşimli uzaklık alanından üretilen ağlar (temsilî; fotoğraflardaki duruşa göre) */
import * as THREE from 'three';
type P = [number, number, number];
const L = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z), mix = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const cap = (p: P, a: P, b: P, ra: number, rb = ra) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = Math.max(0, Math.min(1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2))); return L(w[0] - u[0] * t, w[1] - u[1] * t, w[2] - u[2] * t) - (ra + (rb - ra) * t); };
const ell = (p: P, c: P, r: P) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k = L(x, y, z); return (k - 1) * Math.min(r[0], r[1], r[2]); };
const box = (p: P, c: P, h: P, r = 0.02) => { const q = [Math.abs(p[0] - c[0]) - h[0], Math.abs(p[1] - c[1]) - h[1], Math.abs(p[2] - c[2]) - h[2]]; return L(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - r; };
/** Yüzey ağı (naive surface nets): f<0 içerisi */
export function yuzey(f: (p: P) => number, lo: P, hi: P, s: number) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / s) + 1), [X, Y] = n, at = (i: number, j: number, k: number) => i + X * (j + Y * k), v = new Float32Array(n[0] * n[1] * n[2]);
  // önce iri kutu: ortası yüzeyden kutunun yarıçapından (kumaş kıvrımı payıyla) uzaksa içinde yüzey olamaz, yalnız işareti yazılır
  const B = 4, esik = B * s * 0.5 * Math.sqrt(3) * 1.3 + 0.06;
  for (let K = 0; K < n[2]; K += B) for (let J = 0; J < Y; J += B) for (let I = 0; I < X; I += B) {
    const o = f([lo[0] + (I + 1.5) * s, lo[1] + (J + 1.5) * s, lo[2] + (K + 1.5) * s]), bos = Math.abs(o) > esik;
    for (let k = K; k < Math.min(K + B, n[2]); k++) for (let j = J; j < Math.min(J + B, Y); j++) for (let i = I; i < Math.min(I + B, X); i++) v[at(i, j, k)] = bos ? o : f([lo[0] + i * s, lo[1] + j * s, lo[2] + k * s]);
  }
  const id = new Int32Array(v.length).fill(-1), pos: number[] = [], ix: number[] = [];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) { let c = 0, x = 0, y = 0, z = 0;
    for (const [a, b] of KEN) { const A = [i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2)], B = [i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2)], va = v[at(A[0], A[1], A[2])], vb = v[at(B[0], B[1], B[2])]; if (va < 0 === vb < 0) continue; const t = va / (va - vb); x += A[0] + (B[0] - A[0]) * t; y += A[1] + (B[1] - A[1]) * t; z += A[2] + (B[2] - A[2]) * t; c++; }
    if (c) { id[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (x / c) * s, lo[1] + (y / c) * s, lo[2] + (z / c) * s); } }
  const q = (a: number, b: number, c: number, d: number, ters: boolean) => { if (Math.min(a, b, c, d) < 0) return; if (ters) ix.push(a, c, b, a, d, c); else ix.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const a = v[at(i, j, k)] < 0;
    if (a !== v[at(i + 1, j, k)] < 0) q(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !a);
    if (a !== v[at(i, j + 1, k)] < 0) q(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !a);
    if (a !== v[at(i, j, k + 1)] < 0) q(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !a); }
  const nr: number[] = [], e = s * 0.5; for (let i = 0; i < pos.length; i += 3) { const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]], g = [f([x + e, y, z]) - f([x - e, y, z]), f([x, y + e, z]) - f([x, y - e, z]), f([x, y, z + e]) - f([x, y, z - e])], l = L(g[0], g[1], g[2]) || 1; nr.push(g[0] / l, g[1] / l, g[2] / l); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setIndex(ix); return g;
}
const KEN = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
const kivrim = (p: P, n: number, a: number, egim = 0) => a * Math.abs(Math.sin(Math.atan2(p[0], p[2]) * n * 0.5 + p[1] * egim)) - a * 0.6;
/** Mars: miğferli genç savaşçı, bir kolu kalkık (mızrak), öteki elinde dal; boyu 1,5 m */
export const marsGeo = () => yuzey((p) => {
  let d = cap(p, [0.1, 0.05, 0.02], [0.09, 0.42, 0.03], 0.045, 0.06); d = mix(d, cap(p, [0.09, 0.42, 0.03], [0.07, 0.76, 0], 0.062, 0.092), 0.05);
  d = mix(d, cap(p, [-0.14, 0.05, -0.08], [-0.12, 0.41, 0], 0.043, 0.058), 0.04); d = mix(d, cap(p, [-0.12, 0.41, 0], [-0.075, 0.76, 0], 0.06, 0.09), 0.05);
  d = mix(d, ell(p, [0.11, 0.03, 0.07], [0.05, 0.035, 0.12]), 0.03); d = mix(d, ell(p, [-0.15, 0.03, -0.03], [0.05, 0.035, 0.12]), 0.03);
  d = mix(d, ell(p, [0, 0.8, 0], [0.155, 0.11, 0.11]), 0.06); d = mix(d, ell(p, [0, 0.95, 0], [0.13, 0.16, 0.095]), 0.07); d = mix(d, ell(p, [0, 1.1, 0], [0.175, 0.12, 0.11]), 0.07);
  d = mix(d, ell(p, [0.07, 1.12, 0.075], [0.07, 0.05, 0.04]), 0.03); d = mix(d, ell(p, [-0.07, 1.12, 0.075], [0.07, 0.05, 0.04]), 0.03);
  d = mix(d, cap(p, [-0.17, 1.17, 0], [-0.36, 1.2, 0.05], 0.052, 0.042), 0.05); d = mix(d, cap(p, [-0.36, 1.2, 0.05], [-0.4, 1.46, 0.1], 0.042, 0.032), 0.03); d = mix(d, ell(p, [-0.4, 1.5, 0.1], [0.035, 0.045, 0.035]), 0.03);
  d = mix(d, cap(p, [0.17, 1.17, 0], [0.24, 0.92, 0], 0.052, 0.042), 0.05); d = mix(d, cap(p, [0.24, 0.92, 0], [0.27, 0.8, 0.2], 0.04, 0.03), 0.03); d = mix(d, ell(p, [0.27, 0.79, 0.23], [0.035, 0.035, 0.045]), 0.03);
  d = mix(d, cap(p, [0, 1.18, 0], [0, 1.28, 0.01], 0.055, 0.05), 0.04); d = mix(d, ell(p, [0, 1.37, 0.02], [0.074, 0.1, 0.088]), 0.03);
  d = Math.min(d, Math.max(ell(p, [0, 1.41, 0], [0.1, 0.1, 0.115]), -(p[1] - 1.39 + (p[2] > 0.05 ? 0 : 0.09)))); // miğfer kubbesi
  d = Math.min(d, Math.max(ell(p, [0, 1.47, -0.02], [0.014, 0.13, 0.17]), 1.44 - p[1])); // sorguç
  d = Math.min(d, cap(p, [-0.4, 0.02, 0.1], [-0.4, 1.95, 0.1], 0.011)); // mızrak
  d = Math.min(d, cap(p, [0.27, 0.72, 0.24], [0.3, 1.05, 0.28], 0.01, 0.006)); for (const y of [0.86, 0.94, 1.02]) d = Math.min(d, ell(p, [0.3, y, 0.27], [0.045, 0.022, 0.02]));
  return Math.min(d, box(p, [-0.02, -0.02, 0], [0.24, 0.03, 0.17]));
}, [-0.52, -0.08, -0.26], [0.42, 2.02, 0.42], 0.0165);
/** Başsız togalı heykel, 1,9 m */
export const togaGeo = () => yuzey((p) => {
  const q: P = [p[0], p[1], p[2] * 1.25], egik = 0.009 * Math.sin((p[0] * 1.1 + p[1]) * 58 + Math.sin(p[0] * 9) * 1.2);
  let d = cap(q, [0, 0.12, 0], [0, 0.98, 0], 0.265, 0.2) - kivrim(p, 21, 0.026, 0.25); d = mix(d, ell(p, [0, 1.0, 0], [0.225, 0.22, 0.165]) - egik, 0.1);
  d = mix(d, ell(p, [0, 1.28, 0], [0.215, 0.26, 0.135]) - egik, 0.1); d = mix(d, ell(p, [0, 1.47, 0], [0.265, 0.1, 0.115]), 0.08);
  d = mix(d, cap(p, [0.25, 1.46, 0], [0.31, 1.15, 0.0], 0.075, 0.06), 0.06); d = mix(d, cap(p, [0.31, 1.15, 0], [0.29, 1.02, 0.25], 0.055, 0.04), 0.04); d = mix(d, cap(p, [-0.25, 1.46, 0], [-0.32, 1.16, -0.02], 0.075, 0.06), 0.06); d = mix(d, cap(p, [-0.32, 1.16, -0.02], [-0.31, 0.93, 0.1], 0.052, 0.042), 0.04);
  const kusak = cap(p, [-0.17, 0.9, 0.15], [0.2, 1.42, 0.09], 0.05, 0.06) - 0.008 * Math.sin((p[0] - p[1] * 0.7) * 90); d = mix(d, kusak, 0.05);
  const sarkan = cap(p, [0.31, 1.0, 0.1], [0.29, 0.42, 0.08], 0.05, 0.085) - kivrim([p[0] - 0.3, p[1], p[2] - 0.09], 9, 0.016); d = mix(d, sarkan, 0.05); d = mix(d, cap(p, [0, 1.5, 0], [0, 1.64, 0.01], 0.07, 0.062), 0.05); d = Math.max(d, p[1] - 1.61 + p[0] * 0.25);
  for (const x of [-0.1, 0.12]) d = mix(d, ell(p, [x, 0.06, 0.2], [0.06, 0.05, 0.13]), 0.03);
  return Math.min(d, box(p, [0, -0.02, 0], [0.4, 0.05, 0.34]));
}, [-0.52, -0.12, -0.42], [0.52, 1.76, 0.42], 0.022);
/** Oturan örtülü kadın, 1,5 m */
export const oturanGeo = () => yuzey((p) => {
  const kv = 0.014 * Math.sin((p[0] * 0.7 - p[1]) * 48);
  let d = ell(p, [0, 0.98, -0.06], [0.24, 0.3, 0.17]) - kv; for (const x of [-0.15, 0.15]) { d = mix(d, cap(p, [x, 0.66, -0.05], [x * 1.15, 0.62, 0.34], 0.15, 0.13), 0.1); d = mix(d, cap(p, [x * 1.15, 0.6, 0.34], [x, 0.1, 0.36], 0.125, 0.12), 0.08); d = mix(d, ell(p, [x, 0.05, 0.5], [0.06, 0.045, 0.12]), 0.03); }
  d = mix(d, ell(p, [0, 0.35, 0.3], [0.27, 0.34, 0.14]) - 0.02 * Math.abs(Math.sin(p[0] * 34)), 0.08); d = mix(d, ell(p, [0, 1.2, -0.05], [0.27, 0.13, 0.14]), 0.09);
  d = mix(d, cap(p, [-0.26, 1.2, -0.03], [-0.31, 0.9, 0.05], 0.085, 0.075), 0.06); d = mix(d, cap(p, [-0.31, 0.9, 0.05], [-0.1, 1.16, 0.15], 0.065, 0.045), 0.05); d = mix(d, cap(p, [0.26, 1.2, -0.03], [0.32, 0.88, 0.03], 0.085, 0.075), 0.06); d = mix(d, cap(p, [0.32, 0.88, 0.03], [0.18, 0.76, 0.32], 0.065, 0.045), 0.05);
  d = mix(d, cap(p, [0, 1.28, -0.03], [0, 1.4, -0.01], 0.075, 0.065), 0.05); d = mix(d, ell(p, [0, 1.49, 0.01], [0.085, 0.115, 0.1]), 0.03); d = mix(d, ell(p, [0, 1.47, 0.11], [0.013, 0.03, 0.02]), 0.02);
  const ortu = Math.max(ell(p, [0, 1.46, -0.05], [0.14, 0.18, 0.15]), p[2] - 0.05); d = mix(d, ortu, 0.03); d = mix(d, Math.max(cap(p, [0, 1.42, -0.09], [0, 1.0, -0.14], 0.14, 0.24), p[2] - 0.0), 0.05);
  let t = box(p, [0, 0.27, -0.06], [0.38, 0.27, 0.26]); t = Math.min(t, box(p, [-0.37, 0.55, -0.06], [0.05, 0.3, 0.26]), box(p, [0.37, 0.55, -0.06], [0.05, 0.3, 0.26]), box(p, [0, 0.6, -0.3], [0.4, 0.5, 0.045]), box(p, [0, -0.05, 0.1], [0.45, 0.05, 0.5]));
  return Math.min(d, t);
}, [-0.54, -0.18, -0.44], [0.54, 1.72, 0.72], 0.024);
