/**
 * Hasankeyf — yapıların kütlesi: Zeynel Bey Türbesi, taşıyıcı, köprü ayakları, kale kayalığı, aşağı kent, El Rızk ve taşınan yapılar.
 * Ölçüsü bulunamayan yapıların boyutları fotoğraf oranlarından tahmindir (docs/HASANKEYF.md).
 */
import * as THREE from 'three';
import { Buf, archDrop, face, type Frame, type P3 } from '../shared/archgeo';
import { n2, rng, sm } from '../shared/grid';
import { AYAKLAR, HAMAM0, KALINTI, KAYA, KEMER_UCU, MEYDAN, MINARE, PAD, RIVER, YENI, ZAVIYE0, icinde, kayaDip, kayaUst, nehir, terrainY, type V2 } from './site';

const { PI, abs, atan2, cos, hypot, max, min, round, sin } = Math;
export type Kova = 'tas' | 'moloz' | 'ev' | 'dos' | 'koyu' | 'beton' | 'oyma' | 'desen' | 'tugla' | 'cini' | 'demir' | 'celik' | 'sari';
export type Kovalar = Record<Kova, Buf>;
export const kovalar = (): Kovalar => ({ tas: new Buf(), moloz: new Buf(true), ev: new Buf(true), dos: new Buf(), koyu: new Buf(), beton: new Buf(), oyma: new Buf(), desen: new Buf(), tugla: new Buf(), cini: new Buf(), demir: new Buf(), celik: new Buf(), sari: new Buf() });

/* ===================== Zeynel Bey Türbesi (yerel eksen; kapılar ±z) ===================== */
const R = 3.7, DS = (2 * PI * R) / 8;
export function turbe(b: Kovalar) {
  b.tas.lathe(0, 0, [[4.16, -0.3], [4.16, 0.75], [4.04, 0.85], [3.94, 1.5], [3.6, 1.52]], 64, 3);
  const a = 0.435; for (const o of [0, PI]) b.desen.lathe(0, 0, [[R, 1.5], [R, 7.3]], 26, DS, o + a, o + PI - a);
  b.desen.lathe(0, 0, [[R, 7.3], [R, 8.1]], 64, DS); b.tugla.lathe(0, 0, [[R - 0.05, 8.05], [R + 0.05, 8.1], [R + 0.05, 8.5], [R + 0.13, 8.56], [R + 0.13, 8.78], [R + 0.2, 8.84], [R + 0.2, 9.02], [3.1, 9.14]], 64, 1.2);
  b.desen.lathe(0, 0, [[3.17, 9.1], [3.17, 10.3]], 56, DS * 0.55); b.tugla.lathe(0, 0, [[3.17, 10.3], [3.17, 11], [3.27, 11.05], [3.27, 11.2]], 56, 1.2);
  const P: [number, number][] = [[3.27, 11.2], [3.44, 11.6], [3.53, 12.1], [3.52, 12.6], [3.4, 13.1], [3.16, 13.6], [2.8, 14.05], [2.32, 14.45], [1.74, 14.8], [1.12, 15.07], [0.5, 15.27], [0, 15.4]];
  b.tugla.lathe(0, 0, P, 72, 1.2);
  for (let i = 0; i < 16; i++) { const t = ((i + 0.5) / 16) * 2 * PI, u: P3 = [cos(t), 0, -sin(t)], n: P3 = [sin(t), 0, cos(t)]; for (let k = 1; k < P.length - 1; k++) { const q = (j: number, s: number, e: number): P3 => { const [r, y] = P[j], w = 0.13 * min(1, r / 1.3 + 0.25); return [n[0] * (r + e) + u[0] * w * s, y + e * 0.5, n[2] * (r + e) + u[2] * w * s]; }, e = 0.13, N: P3 = [n[0], 0.4, n[2]];
      b.tugla.quad(q(k - 1, -1, e), q(k - 1, 1, e), q(k, 1, e), q(k, -1, e), N, [0, 0, 0.2, 0, 0.2, 0.4, 0, 0.4]); for (const s of [-1, 1]) b.tugla.quad(q(k - 1, s, -0.05), q(k - 1, s, e), q(k, s, e), q(k, s, -0.05), [u[0] * s, 0, u[2] * s], [0, 0, 0.1, 0, 0.1, 0.4, 0, 0.4]); }
    }
  b.demir.lathe(0, 0, [[0.16, 15.3], [0.05, 15.5], [0.15, 15.68], [0.04, 15.85], [0.09, 16], [0.02, 16.12], [0.015, 16.6]], 10);
  for (let i = 0; i < 8; i++) { const t = ((i + 0.5) / 8) * 2 * PI, x = sin(t), z = cos(t); b.koyu.box(x * 3.12, z * 3.12, 9.75, 0.95, 0.3, 0.12, z, -x); b.tugla.box(x * 3.16, z * 3.16, 9.62, 0.13, 0.4, 0.13, z, -x, 1.2, true); }
  for (const s of [1, -1]) { const F: Frame = { o: [0, s * (R + 0.13)], u: [s, 0], n: [0, s] }, G: Frame = { o: [0, s * (R - 0.85)], u: [s, 0], n: [0, s] }, y0 = 1.5, y1 = 7.3, w = 1.6;
    face(b.tugla, F, -w, w, y0, y1, [{ c: 0, w: 1.75, y0, h: 3.9, kind: 'sivri' }], 0.98, undefined, 1.2); face(b.tugla, G, -1, 1, y0, 5.6, [{ c: 0, w: 1.05, y0, h: 2.05, kind: 'düz' }], 0.25, b.koyu, 1.2);
    for (const k of [-1, 1]) b.tugla.quad([k * w, y0, F.o[1]], [k * w, y0, F.o[1] - s * 0.75], [k * w, y1, F.o[1] - s * 0.75], [k * w, y1, F.o[1]], [k, 0, 0], [0, 0, 0.6, 0, 0.6, 5, 0, 5]); b.tugla.quad([-w, y1, F.o[1]], [w, y1, F.o[1]], [w, y1, F.o[1] - s * 0.6], [-w, y1, F.o[1] - s * 0.6], [0, 1, 0], [0, 0, 2.6, 0, 2.6, 0.5, 0, 0.5]);
    const serit = (x0: number, x1: number, a0: number, a1: number, c: Buf, e: number, k = 0.62) => { const z = F.o[1] + s * e, L = x1 - x0, H = a1 - a0; c.quad([x0, a0, z], [x1, a0, z], [x1, a1, z], [x0, a1, z], [0, 0, s], [0, 0, L / k, 0, L / k, H / k, 0, H / k]); };
    for (const k of [-1, 1]) { serit(k * 1.36 - 0.17, k * 1.36 + 0.17, y0 + 0.3, y1 - 0.42, b.cini, 0.03, 0.34); b.tugla.box(k * 1.57, F.o[1] + s * 0.04, y0, y1 - y0, 0.05, 0.05, 1, 0, 1.2); b.tugla.box(k * 1.13, F.o[1] + s * 0.03, y0, y1 - y0 - 0.5, 0.04, 0.04, 1, 0, 1.2); }
    serit(-1.53, 1.53, y1 - 0.42, y1 - 0.08, b.cini, 0.03, 0.34); serit(-1.0, 1.0, 5.65, 6.65, b.cini, 0.035, 1); b.tugla.box(0, F.o[1] + s * 0.03, 5.56, 0.07, 1.08, 0.05, 1, 0, 1.2, true); b.tugla.box(0, F.o[1] + s * 0.03, y1 - 0.06, 0.1, w + 0.04, 0.07, 1, 0, 1.2, true);
    for (let i = 0; i < 5; i++) b.tas.box(0, s * (3.9 + (5 - i) * 0.17), -0.3, 0.3 + (i + 1) * 0.29, 1.15, (5 - i) * 0.17 + 0.1, 1, 0, 3); }
}
/** Tekerlekli modüler taşıyıcı (SPMT): dört sıra araç, çelik kirişler, beton tabla. Uzunluk z ekseninde, ön −z */
export const TABLA = 2.75;
export function tasiyici(b: Kovalar) {
  for (const x of [-4.35, -1.45, 1.45, 4.35]) { b.sari.box(x, 0, 1.02, 0.34, 1.2, 8.4, 1, 0, 5, true); b.celik.box(x, 0, 0.8, 0.22, 0.5, 8.2, 1, 0, 5, true); for (let i = 0; i < 12; i++) { const z = -7.7 + i * 1.4; b.celik.box(x, z, 0.36, 0.5, 0.12, 0.12); } }
  for (const x of [-4.35, 4.35]) { b.sari.box(x, 9.7, 0.9, 1.15, 1.15, 1.25, 1, 0, 5, true); b.koyu.box(x, 9.7, 1.25, 0.5, 1.17, 0.9); b.celik.box(x + 0.7, 9.1, 2, 0.5, 0.09, 0.09); }
  for (const z of [-4.2, -2.1, 0, 2.1, 4.2]) b.celik.box(0, z, 1.36, 0.49, 5.5, 0.22, 1, 0, 5, true); for (const x of [-3, 3]) b.celik.box(x, 0, 1.36, 0.45, 0.2, 5.2, 1, 0, 5, true);
  b.beton.lathe(0, 0, [[4.3, 1.86], [5.1, 1.86], [5.1, TABLA], [0, TABLA + 0.01]], 12, 3);
}
export function tekerler() { const L: [number, number, number][] = []; for (const x of [-4.35, -1.45, 1.45, 4.35]) for (const d of [-0.72, 0.72]) for (let i = 0; i < 12; i++) L.push([x + d, 0.4, -7.7 + i * 1.4]); return L; }

/* ===================== köprü ===================== */
const yer = (x: number, z: number, r = 4) => min(terrainY(x - r, z - r), terrainY(x + r, z - r), terrainY(x - r, z + r), terrainY(x + r, z + r));
/** Yıkık ayak: akıntıya karşı sivri, arkada yarım yuvarlak; üstü dökülmüş */
function ayak(b: Buf, x: number, z: number, a: V2, y0: number, h: number, seed: number, L = 4.2, W = 5.2) {
  const p: V2[] = [[-L, -W], [0, -W], [L, -W], [L + W * 0.55, -W * 0.5], [L + W * 1.05, 0], [L + W * 0.55, W * 0.5], [L, W], [0, W], [-L, W]]; for (let i = 1; i < 6; i++) { const t = (i / 6) * PI; p.push([-L - sin(t) * W, cos(t) * W]); }
  const C: V2[] = []; for (let i = 0; i < p.length; i++) for (let k = 0; k < 5; k++) { const q = p[(i + 1) % p.length]; C.push([p[i][0] + ((q[0] - p[i][0]) * k) / 5, p[i][1] + ((q[1] - p[i][1]) * k) / 5]); }
  const f: V2 = [-a[1], a[0]], n = C.length, K = 26, ust = (i: number) => { const t = (i / n) * 6.28; return h * (0.7 + 0.3 * n2(cos(t) * 1.7 + seed, sin(t) * 1.7 + seed * 2)) + n2(i * 0.9, seed) * 0.8; };
  const V = (i: number, k: number): P3 => { const j = i % n, H = ust(j), y = (k / K) * H, t = (j / n) * 6.28, u = y / h, kaba = y < 3.2 ? 1.13 : 1, yara = 1 - 0.3 * sm(0.3, 1, u) * max(0, 0.5 + n2(cos(t) * 2.2 + seed * 3, u * 3 + sin(t) * 2.2)) + 0.05 * n2(j * 0.8, k * 0.7 + seed), s = kaba * yara, q = C[j]; return [x + f[0] * q[0] * s + a[0] * q[1] * s, y0 + y, z + f[1] * q[0] * s + a[1] * q[1] * s]; };
  for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) { const A = V(i, k), B = V(i + 1, k), D = V(i + 1, k + 1), E = V(i, k + 1), u = k / K, r = n2(i * 0.37 + seed, k * 0.5), ic = sm(0.42, 0.62, u + r * 0.22), g = 0.86 + 0.28 * n2(i * 1.3, k * 1.7 + seed) * 0.5; b.tint = [(0.5 - 0.05 * ic) * g, (0.4 - 0.09 * ic) * g, (0.27 - 0.09 * ic) * g]; if (k < 3) b.tint = [0.2 * g, 0.19 * g, 0.13 * g]; b.quad(A, B, D, E, [(A[0] + B[0]) / 2 - x, 0.1, (A[2] + B[2]) / 2 - z], [0, 0, 1, 0, 1, 1, 0, 1]); }
  const T = (i: number, s: number, d: number): P3 => { const q = V(i, K); return [x + (q[0] - x) * s, q[1] - d + n2(i * 0.7, s * 9 + seed) * 0.9, z + (q[2] - z) * s]; };
  for (let i = 0; i < n; i++) { b.tint = i % 3 ? [0.34, 0.27, 0.17] : [0.25, 0.27, 0.11]; b.quad(V(i, K), V(i + 1, K), T((i + 1) % n, 0.6, 0.5), T(i, 0.6, 0.5), [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); b.v3(T(i, 0.6, 0.5), T((i + 1) % n, 0.6, 0.5), [x, y0 + h * 0.62, z], [0, 1, 0], 4); }
}
function kemer(b: Buf, A: V2, B: V2, y0: number, h: number, w: number, t: number) {
  const L = hypot(B[0] - A[0], B[1] - A[1]), u: V2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], v: V2 = [-u[1], u[0]], N = 20, tb = y0 + h + 1.1;
  const P = (s: number, y: number, k: number): P3 => [A[0] + u[0] * s + v[0] * k * w, y, A[1] + u[1] * s + v[1] * k * w];
  for (let i = 0; i < N; i++) { const s0 = (i / N) * L, s1 = ((i + 1) / N) * L, y = (s: number) => y0 + h + archDrop('sivri', L, (s / L) * 2 - 1), top = (s: number) => max(y(s) + t, tb - 1.6 * abs(n2(s * 0.4, 4)) - 3.2 * sm(0.2, 0, abs(s / L - 0.62))); const g = 0.9 + 0.2 * n2(i, 3); b.tint = [0.46 * g, 0.35 * g, 0.22 * g];
    for (const k of [-1, 1]) b.quad(P(s0, y(s0), k), P(s1, y(s1), k), P(s1, top(s1), k), P(s0, top(s0), k), [v[0] * k, 0, v[1] * k], [0, 0, 1, 0, 1, 1, 0, 1]); b.quad(P(s0, y(s0), -1), P(s1, y(s1), -1), P(s1, y(s1), 1), P(s0, y(s0), 1), [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); b.quad(P(s0, top(s0), -1), P(s1, top(s1), -1), P(s1, top(s1), 1), P(s0, top(s0), 1), [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); }
}
export function eskiKopru(b: Kovalar) {
  const a: V2 = [-0.945, -0.327]; ayak(b.moloz, ...AYAKLAR[0], a, -3, 25, 3, 4.4, 6); ayak(b.moloz, ...AYAKLAR[1], a, -3, 23, 8, 4.2, 5.2); ayak(b.moloz, ...AYAKLAR[2], a, yer(...AYAKLAR[2]) - 2, 14, 12, 3.6, 3.6);
  ayak(b.moloz, -7, -148, a, yer(-7, -148) - 2, 18, 21, 2.6, 5); const y = yer(...KEMER_UCU, 2) - 1; kemer(b.moloz, [AYAKLAR[2][0] + a[0] * 2.4, AYAKLAR[2][1] + a[1] * 2.4], [-3, -146.7], y, 11, 3.2, 1.3);
}
/** 1967 sonrası karayolu köprüsü (sadeleştirilmiş) */
export function yeniKopru(b: Kovalar) { const c: V2 = [242, -238], u: V2 = [0.55, 0.835], y = 17; b.beton.box(...c, y, 1.3, 105, 4.6, ...u, 6, true); for (const s of [-1, 1]) b.beton.box(c[0] - u[1] * 4.4 * s, c[1] + u[0] * 4.4 * s, y + 1.3, 0.9, 105, 0.14, ...u, 6);
  const L = 210, o: V2 = [c[0] - u[0] * L / 2, c[1] - u[1] * L / 2], n: V2 = [u[1], -u[0]], H = [17, 61, 105, 149, 193].map((q) => ({ c: q, w: q === 17 || q === 193 ? 28 : 40, y0: -3, h: 17.5, kind: 'yuvarlak' as const }));
  for (const s of [-1, 1]) face(b.beton, { o: s > 0 ? [o[0] + n[0] * 3.6, o[1] + n[1] * 3.6] : [o[0] + u[0] * L - n[0] * 3.6, o[1] + u[1] * L - n[1] * 3.6], u: [u[0] * s, u[1] * s], n: [n[0] * s, n[1] * s] }, 0, L, -3, y + 0.1, H, s > 0 ? 7.2 : 0, undefined, 6); }

/* ===================== kale kayalığı ===================== */
function yumusat(P: V2[], k: number): V2[] { for (; k--;) P = P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]] as V2[]; }); return P; }
export function kayalik(low: boolean) {
  const S = yumusat(KAYA, 2), st = low ? 4.5 : 2.4, pts: { x: number; z: number; s: number }[] = []; let tot = 0, tasan = 0;
  for (let i = 0; i < S.length; i++) { const p = S[i], q = S[(i + 1) % S.length], L = hypot(q[0] - p[0], q[1] - p[1]); let t = tasan; for (; t < L; t += st) pts.push({ x: p[0] + ((q[0] - p[0]) * t) / L, z: p[1] + ((q[1] - p[1]) * t) / L, s: tot + t }); tasan = t - L; tot += L; }
  const n = pts.length, rows = low ? 22 : 40, r = rng(17), oyuk = Array.from({ length: 34 }, () => ({ s: r() * tot, y: 10 + r() * 45, a: 7 + r() * 13, b: 8 + r() * 12, d: 3 + r() * 4 })), nor = pts.map((_, i) => { const a = pts[(i + n - 3) % n], c = pts[(i + 3) % n], L = hypot(c.x - a.x, c.z - a.z); let x = (c.z - a.z) / L, z = -(c.x - a.x) / L; if (icinde(KAYA, pts[i].x + x * 9, pts[i].z + z * 9)) { x = -x; z = -z; } return [x, z] as V2; });
  const p: number[] = [], c: number[] = [], t: number[] = [], ix: number[] = [], P: P3[][] = [];
  for (let i = 0; i <= n; i++) { const q = pts[i % n], [nx, nz] = nor[i % n], per = q.s, y0 = kayaDip(q.x, q.z) - 6, y1 = kayaUst(q.x - nx * 10, q.z - nz * 10) + 0.4, col: P3[] = [];
    const G = (x: number, y: number, sx: number, sy: number) => { const w = sm(tot - 60, tot, per), f = (o: number) => n2((per + o) / sx, y / sy + x); return f(0) * (1 - w) + f(-tot) * w; };
    for (let k = 0; k <= rows + 3; k++) { let y: number, d: number; if (k > rows) { d = [-6, -15, -27][k - rows - 1]; y = k === rows + 1 ? y1 + 0.5 : kayaUst(q.x + nx * d, q.z + nz * d) + (k === rows + 2 ? 0.5 : -0.6); } else { const u = k / rows; y = y0 + (y1 - y0) * u; const yarik = abs(G(7, y, 19, 130)), kat = n2(5.3 + per / 160, y / 4.2); d = 7 * G(3, y, 55, 70) + 4.2 * G(13, y, 21, 19) - 4.5 * sm(0.16, 0, yarik) + 1.9 * G(1, y, 6.5, 6) + 0.8 * G(31, y, 2.8, 2.6) + 1.3 * sm(-0.05, 0.12, kat) + 5 * sm(20, 0, y - y0) * (0.6 + 0.6 * G(5, y, 14, 40)); for (const o of oyuk) { const e = min(abs(per - o.s), tot - abs(per - o.s)) / o.a, g = (y - y0 - o.y) / o.b; if (e < 1 && abs(g) < 1) d -= o.d * sm(1, 0.35, hypot(e, g)); } d -= 1.6 * sm(0.93, 1, u); }
      const v: P3 = [q.x + nx * d, y, q.z + nz * d]; col.push(v); p.push(...v); t.push(per / 7, y / 7);
      const u = (y - y0) / (y1 - y0), akinti = sm(0.05, 0.5, G(11, y, 5.5, 110)) * 0.5 * sm(0.15, 0.75, u), pas = sm(-0.1, 0.5, G(23, y, 26, 34)), kat = 0.13 * n2(9 + per / 90, y / 2.6) + 0.12 * G(41, y, 9, 8), g = 0.96 - akinti + kat; if (k > rows) c.push(0.36, 0.31, 0.17); else c.push(0.5 * g, (0.42 - 0.075 * pas) * g, (0.315 - 0.15 * pas) * g); }
    P.push(col); }
  const w = rows + 4; for (let i = 0; i < n; i++) for (let k = 0; k < w - 1; k++) { const a = i * w + k, b = a + w; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const a = P[0][5], b2 = P[1][5], up = (b2[0] - a[0]) * nor[0][1] - (b2[2] - a[2]) * nor[0][0]; if (up < 0) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  return { g, P, nor, n, rows };
}
/** Kayaya oyulmuş konutların ağızları: sıra sıra, kent yanında daha sık */
export function magaralar(b: Kovalar, K: ReturnType<typeof kayalik>) { const r = rng(29), N = K.n;
  for (let i = 0; i < 520; i++) { const j = (r() * N) | 0, q = K.P[j][0], dogu = q[0] > 20 && q[2] < 330, kuzey = q[2] < 210; if (!dogu && !(kuzey && r() < 0.3)) continue; const k = 4 + ((r() * 5) | 0) * round(K.rows / 13) + (r() < 0.3 ? 1 : 0); if (k > K.rows * 0.75) continue; const p = K.P[j][k], [nx, nz] = K.nor[j], w = 0.8 + r() * 0.8, h = 1.7 + r() * 1.1, u: V2 = [nz, -nx], e = 0.5, y = p[1];
    const A = (s: number, v: number): P3 => [p[0] + nx * e + u[0] * s, y + v, p[2] + nz * e + u[1] * s], n: P3 = [nx, 0, nz]; b.koyu.quad(A(-w, 0), A(w, 0), A(w, h * 0.65), A(-w, h * 0.65), n, [0, 0, 1, 0, 1, 1, 0, 1]); b.koyu.quad(A(-w, h * 0.65), A(w, h * 0.65), A(w * 0.45, h), A(-w * 0.45, h), n, [0, 0, 1, 0, 1, 1, 0, 1]); } }
/** Yıkık duvar: kırık çizgi boyunca, üstü dökülmüş */
function duvar(b: Buf, L: V2[], y: number | null, h: number, t: number, seed: number, kir = 0.45) { const r = rng(seed); for (let i = 1; i < L.length; i++) { const [a, c] = [L[i - 1], L[i]], l = hypot(c[0] - a[0], c[1] - a[1]), n = max(1, round(l / 1.6)), u: V2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; for (let k = 0; k < n; k++) { const s = ((k + 0.5) / n) * l, x = a[0] + u[0] * s, z = a[1] + u[1] * s, g = y ?? terrainY(x, z); b.box(x, z, g - 1.5, 1.5 + h * (1 - kir * r()), l / n / 2 + 0.02, t, ...u, 4); } } }
export function kaleUstu(b: Kovalar) {
  const y = (x: number, z: number) => kayaUst(x, z), k1 = y(76, 82); b.tas.box(76, 84, k1 - 3, 13, 8, 5.4, 0.94, 0.34, 4); for (const s of [-4, 0, 4]) { const x = 76 + 0.94 * s + 0.34 * 5.42, z = 84 + 0.34 * s - 0.94 * 5.42; b.koyu.box(x, z, k1 + 4.5, 2.4, 0.8, 0.1, 0.94, 0.34); } duvar(b.tas, [[69, 80], [83.5, 85.5]], k1 + 10, 3, 0.7, 4, 0.8);
  for (const L of [[[56, 78], [30, 84], [-10, 101], [-60, 122]], [[-84, 128], [-130, 142], [-178, 162]], [[94, 108], [98, 128], [88, 158]], [[62, 212], [48, 250]]] as V2[][]) for (let i = 1; i < L.length; i++) duvar(b.tas, [L[i - 1], L[i]], y((L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2), 3.6, 0.8, 31 + i, 0.8);
  const s = y(-90, 200); duvar(b.tas, [[-112, 184], [-72, 184], [-72, 222], [-112, 222], [-112, 184]], s, 7, 0.9, 6, 0.75); duvar(b.tas, [[-92, 184], [-92, 222]], s, 5, 0.7, 7, 0.8); duvar(b.tas, [[-112, 204], [-72, 204]], s, 5, 0.7, 8, 0.85); b.tas.box(-102, 172, y(-102, 172) - 2, 20, 2.9, 2.9, 0.98, 0.17, 4); b.koyu.box(-102, 169, y(-102, 172) + 9, 2.2, 0.6, 0.12);
  const m = y(-45, 262); duvar(b.tas, [[-66, 250], [-28, 250], [-28, 272], [-66, 272], [-66, 250]], m, 6, 0.8, 9, 0.5); minare(b, -24, 262, m, 14, 1.5, 5);
  const r = rng(77); for (let i = 0; i < 46; i++) { const x = -190 + r() * 240, z = 150 + r() * 250; if (!icinde(KAYA, x, z) || !icinde(KAYA, x + 14, z) || !icinde(KAYA, x - 14, z)) continue; const a = 3 + r() * 5, c = 3 + r() * 4; duvar(b.tas, [[x - a, z - c], [x + a, z - c], [x + a, z + c], [x - a, z + c]], y(x, z), 2.4, 0.4, 100 + i, 0.9); }
}

/* ===================== aşağı kent ===================== */
const RENK: P3[] = [[0.43, 0.34, 0.225], [0.38, 0.29, 0.185], [0.47, 0.41, 0.31], [0.42, 0.29, 0.185], [0.34, 0.275, 0.2], [0.52, 0.45, 0.33], [0.4, 0.25, 0.16]];
export function asagiKent(b: Kovalar, low: boolean) {
  const r = rng(41), L: [number, number, number][] = [], agac: V2[] = [];
  const ev = (x: number, z: number, ux: number, uz: number, kat: number, a: number, c: number) => { const vx = -uz, vz = ux, k = [terrainY(x + ux * a, z + uz * a), terrainY(x - ux * a, z - uz * a), terrainY(x + vx * c, z + vz * c), terrainY(x - vx * c, z - vz * c)], y = max(...k) - 0.4, dip = min(...k) - 1.5; let t = RENK[(r() * RENK.length) | 0]; const g = 0.85 + r() * 0.3; t = [t[0] * g, t[1] * g, t[2] * g]; b.ev.tint = t; const h = 3 + r() * 0.5;
    const oda = (cx: number, cz: number, yy: number, A: number, C: number, dd: number) => { b.ev.box(cx, cz, dd, yy + h - dd, A, C, ux, uz, 4); b.ev.box(cx, cz, yy + h, 0.28, A + 0.12, C + 0.12, ux, uz, 4, true);
      for (const [nx, nz, w, d] of [[vx, vz, A, C], [-vx, -vz, A, C], [ux, uz, C, A], [-ux, -uz, C, A]]) { const n = max(1, round(w / 1.7)); for (let i = 0; i < n; i++) { if (r() < 0.22) continue; const s = ((i + 0.5) / n) * 2 * w - w, kapi = r() < 0.16 && dd < yy - 0.2; b.koyu.box(cx + nx * d - nz * s, cz + nz * d + nx * s, yy + (kapi ? 0.1 : 1), kapi ? 2 : 1.15, kapi ? 0.5 : 0.42, 0.05, -nz, nx); } } };
    oda(x, z, y, a, c, dip); if (kat > 1) { const s = r() < 0.5 ? -1 : 1, q = 0.55 + r() * 0.45; oda(x + ux * a * (1 - q) * s, z + uz * a * (1 - q) * s, y + h, a * q, c * (0.7 + r() * 0.3), y + h - 0.2); } };
  const uygun = (x: number, z: number, m: number) => !icinde(KAYA, x, z) && hypot(x - MINARE[0], z - MINARE[1]) > 17 && hypot(x - 300, z - 55) > 10 && nehir(x, z).yan < 0 && nehir(x, z).d > RIVER.half + 13 && L.every(([a, c, q]) => hypot(a - x, c - z) > q + m) && [[12, 0], [-12, 0], [0, 12], [0, -12]].every(([a, c]) => !icinde(KAYA, x + a, z + c));
  const NN = low ? 230 : 460; for (let i = 0; i < 14000 && L.length < NN; i++) { const kiyi = i < 1600, x = 118 + (kiyi ? r() * 360 : r() ** 1.5 * 560), z = kiyi ? -330 + r() * 340 : -270 + r() * 620, q = nehir(x, z); if (kiyi && (q.d > RIVER.half + 34)) continue; const a = 3.4 + r() * 3.2, c = 3.2 + r() * 2.2, m = hypot(a, c) * 0.7; if (!uygun(x, z, m)) continue; if (!kiyi && (z > 80 + x * 0.55 || (x > 480 && r() < 0.6))) continue; L.push([x, z, m]); const t = kiyi ? atan2(q.dir[1], q.dir[0]) + (r() - 0.5) * 0.25 : 0.25 + (r() - 0.5) * 0.4; ev(x, z, cos(t), sin(t), r() < (kiyi ? 0.6 : 0.4) ? 2 : 1, a, c); }
  for (let i = 0; i < 2600 && agac.length < (low ? 90 : 190); i++) { const x = 115 + r() * 560, z = -300 + r() * 640; if (uygun(x, z, 3.4) && z < 110 + x * 0.6) agac.push([x, z]); }
  minare(b, 300, 55, terrainY(300, 55), 22, 1.6, 4); return agac;
}

/* ===================== camiler, hamam, zaviye ===================== */
/** Kare kaideli, bezeme kuşaklı minare */
function minare(b: Kovalar, x: number, z: number, y: number, h: number, r: number, kusak: number, tepe = false) {
  const kh = h * 0.24, s0 = kh + 1.3, H = h - s0; b.tas.box(x, z, y - 3, kh + 3, r * 1.35, r * 1.35, 1, 0, 3); b.tas.box(x, z, y + kh, 0.35, r * 1.45, r * 1.45, 1, 0, 3, true); b.tas.lathe(x, z, [[r * 1.4, y + kh + 0.35], [r * 1.1, y + s0]], 8, 3, PI / 8, PI / 8 + 2 * PI);
  b.tas.lathe(x, z, [[r * 1.04, y + s0], [r * 0.94, y + h]], 28, 3); for (let i = 0; i < kusak; i++) { const q = y + s0 + (H * (i + 0.35)) / kusak, d = r * 1.03; b.oyma.lathe(x, z, [[d + 0.05, q], [d + 0.05, q + H * 0.09]], 28, 1.6); for (const e of [-0.12, H * 0.09]) b.tas.lathe(x, z, [[d - 0.05, q + e], [d + 0.14, q + e], [d + 0.14, q + e + 0.14], [d - 0.05, q + e + 0.16]], 28, 3); }
  for (const a of [0, PI / 2, PI, -PI / 2]) face(b.oyma, { o: [x + sin(a) * (r * 1.35 + 0.03), z + cos(a) * (r * 1.35 + 0.03)], u: [cos(a), -sin(a)], n: [sin(a), cos(a)] }, -r * 0.95, r * 0.95, y + kh * 0.45, y + kh * 0.93, [{ c: 0, w: r * 1.1, y0: y + kh * 0.45, h: kh * 0.4, kind: 'sivri' }], 0, undefined, 1.6);
  if (tepe) { b.tas.lathe(x, z, [[r * 0.94, y + h], [r * 1.35, y + h + 0.8], [r * 1.35, y + h + 1.1], [r * 0.8, y + h + 1.12], [r * 0.76, y + h + 3.6], [r * 0.86, y + h + 3.7], [r * 0.7, y + h + 4.4], [r * 0.3, y + h + 4.9], [0, y + h + 5]], 24, 3); b.koyu.box(x, z - r * 0.8, y + h + 1.2, 1.7, 0.35, 0.06); } else b.tas.lathe(x, z, [[r * 0.94, y + h], [r * 0.6, y + h - 0.5], [0, y + h - 0.6]], 24, 3);
}
function kubbe(b: Buf, x: number, z: number, y: number, r: number, k = 0.75) { const P: [number, number][] = [[r * 1.08, y - 0.5], [r * 1.08, y]]; for (let i = 0; i <= 8; i++) { const a = (i / 8) * (PI / 2); P.push([i === 8 ? 0 : r * cos(a), y + r * k * sin(a)]); } b.lathe(x, z, P, 28, 3); }
function kemerliDuvar(b: Kovalar, o: V2, u: V2, L: number, y: number, h: number, n: number, w: number, ah: number, t = 0.9) { const nn: V2 = [u[1], -u[0]], H = Array.from({ length: n }, (_, i) => ({ c: ((i + 0.5) / n) * L, w, y0: y, h: ah, kind: 'sivri' as const })); face(b.tas, { o, u, n: nn }, 0, L, y - 2, y + h, H, t, b.koyu, 3); const q: V2 = [o[0] - nn[0] * t, o[1] - nn[1] * t]; b.tas.box(q[0] + (u[0] * L) / 2 + nn[0] * t * 0.5, q[1] + (u[1] * L) / 2 + nn[1] * t * 0.5, y + h, 0.3, L / 2 + 0.15, t / 2 + 0.15, ...u, 3, true); b.tas.quad([q[0], y - 2, q[1]], [q[0] + u[0] * L, y - 2, q[1] + u[1] * L], [q[0] + u[0] * L, y + h, q[1] + u[1] * L], [q[0], y + h, q[1]], [-nn[0], 0, -nn[1]], [0, 0, L / 3, 0, L / 3, h / 3, 0, h / 3]); }
/** El Rızk Camii: minare, avlu duvarı ve harimin kuzey duvarı */
export function rizk(b: Kovalar, c: V2, yeni: boolean) { const [x, z] = c, y = yeni ? max(yer(x, z, 16), 62) + 1 : terrainY(x, z); minare(b, x, z, y, 25, 1.75, 6, true);
  if (yeni) { b.tas.box(x + 8, z + 6, y - 9, 9, 25, 15, 1, 0, 3); b.dos.box(x + 8, z + 6, y, 0.05, 24.6, 14.6); }
  kemerliDuvar(b, [x + 26, z + 8], [-1, 0], 22, y, 6, yeni ? 5 : 3, 2.6, 4.2); if (yeni) { b.tas.box(x + 15, z + 13.5, y, 5.4, 11, 4.6, 1, 0, 3); kubbe(b.tas, x + 19, z + 13.5, y + 6, 3.4, 0.6); }
  duvar(b.tas, [[x + 2.6, z], [x + 26, z - 1], [x + 26, z + 8]], y, yeni ? 2.6 : 3.4, 0.5, 5, yeni ? 0.1 : 0.7); }
export function hamam(b: Kovalar, c: V2) { const [x, z] = c, y = yer(x, z, 7) + 0.3; b.tas.box(x, z, y - 3, 6.8, 7, 5, 1, 0, 3); b.tas.box(x, z, y + 3.8, 0.25, 7.15, 5.15, 1, 0, 3, true); b.tas.lathe(x - 2, z, [[4.1, y + 4], [4.1, y + 4.8], [3.9, y + 4.9]], 8, 3, PI / 8, PI / 8 + 2 * PI); kubbe(b.tas, x - 2, z, y + 4.9, 3.6, 0.7); kubbe(b.tas, x + 4.4, z - 2.2, y + 4.1, 1.7, 0.7); kubbe(b.tas, x + 4.4, z + 2.2, y + 4.1, 1.7, 0.7); for (const s of [-1, 1]) { b.koyu.box(x + 4.4, z + s * 5.02, y, 2.1, 0.55, 0.06); b.koyu.box(x - 2, z + s * 5.02, y + 1.6, 0.9, 0.35, 0.05); } duvar(b.tas, [[x + 7, z - 5], [x + 13, z - 5], [x + 13, z + 5], [x + 7, z + 5]], null, 1.8, 0.45, 12, 0.7); }
export function zaviye(b: Kovalar, c: V2) { const [x, z] = c, y = yer(x, z, 6) + 0.3; b.tas.box(x, z, y - 3, 9, 4.4, 4.4, 1, 0, 3); b.tas.lathe(x, z, [[4.3, y + 6], [4.3, y + 7.3], [4.1, y + 7.4]], 8, 3, PI / 8, PI / 8 + 2 * PI); kubbe(b.tas, x, z, y + 7.4, 3.9, 0.62); for (const s of [-1, 1]) { b.koyu.box(x + s * 1.9, z + 4.42, y + 1.2, 1.8, 0.55, 0.06); b.koyu.box(x + 4.42, z + s * 1.9, y + 1.2, 1.8, 0.06, 0.55); } b.tas.box(x - 7.4, z - 2, y - 2, 11.5, 1.5, 1.5, 1, 0, 3); duvar(b.tas, [[x - 15, z - 9], [x + 13, z - 9], [x + 13, z + 9], [x - 15, z + 9], [x - 15, z - 9]], null, 1.7, 0.5, 13, 0.35); duvar(b.tas, [[x - 11, z - 8], [x - 11, z + 8]], null, 1.5, 0.45, 14, 0.7); }
export function kulturPark(b: Kovalar) {
  rizk(b, YENI.rizk, true); hamam(b, YENI.hamam); zaviye(b, YENI.zaviye);
  { const [x, z] = YENI.suleyman, y = yer(x, z, 16) + 0.6; b.dos.box(x + 10, z, y - 5, 5.05, 38, 26, 0.9, -0.43, 3); minare(b, x - 14, z + 6, y, 23, 1.7, 5); for (const [a, c, r] of [[0, 0, 3.6], [9, -3, 3], [17, -6, 2.6]]) { b.tas.box(x + a, z + c, y, 4.6, r + 0.8, r + 0.8, 0.9, -0.43, 3); kubbe(b.tas, x + a, z + c, y + 5, r, 0.7); b.koyu.box(x + a + 0.43 * (r + 0.82), z + c + 0.9 * (r + 0.82), y, 2.8, 0.9, 0.06, 0.9, -0.43); } duvar(b.tas, [[x - 11, z + 8], [x + 14, z - 2], [x + 22, z + 14], [x - 3, z + 24], [x - 11, z + 8]], y, 2.6, 0.5, 15, 0.7); duvar(b.tas, [[x + 2, z + 4], [x + 9, z + 19]], y, 2.2, 0.5, 16, 0.8); }
  { const [x, z] = YENI.koc, y = yer(x, z, 10) + 0.5; b.dos.box(x, z, y - 4, 4.05, 17, 14); b.tas.box(x + 4, z, y, 5.2, 4.6, 4.6, 1, 0, 3); kubbe(b.tas, x + 4, z, y + 5.6, 3.7, 0.7); kemerliDuvar(b, [x + 8, z + 5.6], [-1, 0], 18, y, 5.6, 3, 3, 4.2); duvar(b.tas, [[x - 10, z + 5], [x - 10, z - 6], [x, z - 6]], y, 3, 0.5, 18, 0.7); }
  { const [x, z] = YENI.muze, y = yer(x, z, 20) + 0.5, u: V2 = [0.72, 0.69]; b.beton.box(x, z, y - 5, 14, 27, 19, ...u, 5); b.beton.box(x - 14, z + 16, y - 5, 10.5, 15, 10, ...u, 5); b.beton.box(x + 8, z - 6, y + 9, 3, 14, 10, ...u, 5); for (let i = -3; i < 4; i++) b.koyu.box(x + u[0] * i * 7 - u[1] * 19.04, z + u[1] * i * 7 + u[0] * 19.04, y + 0.5, 6.5, 1.1, 0.08, ...u); b.dos.box(x - 40, z + 26, y - 5, 4.6, 30, 24, ...u, 3); }
}
/** Türbenin yeni yeri: taş döşeli dairesel meydan, çokgen basamak ve yanındaki kazı kalıntıları */
export function meydan(b: Kovalar) { const [x, z] = PAD, y = MEYDAN.y, r = MEYDAN.r; b.dos.lathe(x, z, [[r + 0.5, y - 1.5], [r + 0.5, y + 0.12], [r, y + 0.12], [r, y + 0.03], [0, y + 0.04]], 64, 3); b.tas.lathe(x, z, [[6.5, y - 0.2], [6.5, y + 0.22], [5.7, y + 0.23], [5.7, y + 0.45], [0, y + 0.46]], 14, 3);
  const { x: X, z: Z, a, b: B } = KALINTI; duvar(b.tas, [[X - a, Z - B], [X + a, Z - B], [X + a, Z + B], [X - a, Z + B], [X - a, Z - B]], y, 1.3, 0.45, 51, 0.6); duvar(b.tas, [[X - 3, Z - B], [X - 3, Z + B]], y, 1.1, 0.4, 52, 0.7); duvar(b.tas, [[X - 3, Z], [X + a, Z]], y, 1, 0.4, 53, 0.7);
  for (let i = 0; i < 8; i++) { const t = 0.5 + (i / 8) * 2 * PI, bx = x + sin(t) * (r - 3), bz = z + cos(t) * (r - 3); if (hypot(bx - X, bz - Z) > 14) b.tas.box(bx, bz, y, 0.48, 1.1, 0.28, cos(t), -sin(t), 3); } }
/** Taşınmadan önce kıyıda duran yapılar */
export function eskiYapilar(b: Kovalar) { rizk(b, MINARE, false); hamam(b, HAMAM0); zaviye(b, ZAVIYE0); }
