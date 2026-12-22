/**
 * Mardin — Zinciriye Medresesi ile alt evlerin kütlesi. Katı/boşluk kutuları sırayla bir ızgaraya yazılır (`oy`), açıkta kalan yüzler
 * tek ağda toplanır; kemer dolguları, tonozlar, mukarnaslar, kubbe altları, basamaklar ve silmeler üstüne eklenir. Oda boşlukları
 * yürüme verisinden (site.ts `FLOORS`) gelir.
 */
import { Buf, archDrop, type P3 } from '../shared/archgeo';
import { rng } from '../shared/grid';
import { ABBARA, BEDS, COURT, DIS, DOMES, FLOORS, PIERS, POOL, PORTAL, REVAK, ROOFHOLE, STAIR_A, STAIR_B, STAR, TOMB, UPCOURT, Y, type Floor } from './site';
const { abs, max, min, round, sin, cos, PI, hypot } = Math;
type Op = [solid: boolean, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tag?: number];
/** Yüzlerin gideceği ağlar: 0 dış, 1 avlu/dış taş, 2 iç, 3 karanlık */
export interface Bufs { dis: Buf; ic: Buf; dos: Buf; oyma: Buf; oyma2: Buf; demir: Buf; koyu: Buf; ahsap: Buf; toprak: Buf; su: Buf; yesil: Buf; kubbeIc: Buf; ev: Buf }
export const bufs = (): Bufs => ({ dis: new Buf(), ic: new Buf(), dos: new Buf(), oyma: new Buf(), oyma2: new Buf(), demir: new Buf(), koyu: new Buf(), ahsap: new Buf(), toprak: new Buf(), su: new Buf(), yesil: new Buf(), kubbeIc: new Buf(), ev: new Buf(true) });

function oy(ops: Op[], out: (tag: number) => Buf, dos: Buf) {
  const cut = (i: number, lim: [number, number]) => [...new Set([...lim, ...ops.flatMap((o) => [o[i] as number, o[i + 1] as number])].filter((v) => v >= lim[0] && v <= lim[1]).map((v) => round(v * 1000) / 1000))].sort((a, b) => a - b);
  const X = cut(1, [-60, 80]), YY = cut(3, [-30, 30]), Z = cut(5, [-40, 60]), nx = X.length - 1, ny = YY.length - 1, nz = Z.length - 1, g = new Uint8Array(nx * ny * nz), at = (i: number, j: number, k: number) => (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? 0 : g[(i * ny + j) * nz + k]);
  const lo = (A: number[], v: number) => { let i = 0; while (i < A.length && A[i] < v - 5e-4) i++; return i; };
  for (const o of ops) { const [i0, i1, j0, j1, k0, k1] = [lo(X, o[1]), lo(X, o[2]), lo(YY, o[3]), lo(YY, o[4]), lo(Z, o[5]), lo(Z, o[6])], v = o[0] ? 255 : o[7] ?? 0; for (let i = i0; i < min(i1, nx); i++) for (let j = j0; j < min(j1, ny); j++) for (let k = k0; k < min(k1, nz); k++) g[(i * ny + j) * nz + k] = v; }
  const uv = [0, 0, 0, 0, 0, 0, 0, 0];
  // dik yüzler x'e, z'ye; yataylar y'ye bakar; aynı satırdaki eş yüzler birleştirilir
  for (let i = 0; i <= nx; i++) for (let j = 0; j < ny; j++) { let s = 0, key = -1; const end = (k: number) => { if (key >= 0) { const t = key >> 1, d = key & 1 ? 1 : -1; out(t).quad([X[i], YY[j], Z[s]], [X[i], YY[j], Z[k]], [X[i], YY[j + 1], Z[k]], [X[i], YY[j + 1], Z[s]], [d, 0, 0], uv); } }; for (let k = 0; k <= nz; k++) { let q = -1; if (k < nz) { const a = at(i - 1, j, k), b = at(i, j, k); if ((a === 255) !== (b === 255)) q = a === 255 ? b * 2 + 1 : a * 2; } if (q !== key) { end(k); s = k; key = q; } } }
  for (let k = 0; k <= nz; k++) for (let j = 0; j < ny; j++) { let s = 0, key = -1; const end = (i: number) => { if (key >= 0) { const t = key >> 1, d = key & 1 ? 1 : -1; out(t).quad([X[s], YY[j], Z[k]], [X[i], YY[j], Z[k]], [X[i], YY[j + 1], Z[k]], [X[s], YY[j + 1], Z[k]], [0, 0, d], uv); } }; for (let i = 0; i <= nx; i++) { let q = -1; if (i < nx) { const a = at(i, j, k - 1), b = at(i, j, k); if ((a === 255) !== (b === 255)) q = a === 255 ? b * 2 + 1 : a * 2; } if (q !== key) { end(i); s = i; key = q; } } }
  for (let j = 1; j <= ny; j++) for (let k = 0; k < nz; k++) { let s = 0, key = -1; const end = (i: number) => { if (key >= 0) { const t = key >> 1, up = key & 1; (up ? dos : out(t)).quad([X[s], YY[j], Z[k]], [X[i], YY[j], Z[k]], [X[i], YY[j], Z[k + 1]], [X[s], YY[j], Z[k + 1]], [0, up ? 1 : -1, 0], uv); } }; for (let i = 0; i <= nx; i++) { let q = -1; if (i < nx) { const a = at(i, j - 1, k), b = at(i, j, k); if ((a === 255) !== (b === 255)) q = a === 255 ? b * 2 + 1 : a * 2; } if (q !== key) { end(i); s = i; key = q; } } }
}
const U0 = [0, 0, 0, 0, 0, 0, 0, 0];
/** Dikdörtgen boşluğun üstünü sivri kemere çeviren dolgu; ax: geçiş yönü */
function kemer(b: Buf, ax: 'x' | 'z', a0: number, a1: number, s0: number, s1: number, top: number, kind: 'sivri' | 'yuvarlak' = 'sivri') {
  const N = 14, w = a1 - a0, P = (a: number, y: number, s: number): P3 => (ax === 'z' ? [a, y, s] : [s, y, a]), n = (d: number): P3 => (ax === 'z' ? [0, 0, d] : [d, 0, 0]);
  for (let i = 0; i < N; i++) { const u0 = (i / N) * 2 - 1, u1 = ((i + 1) / N) * 2 - 1, x0 = a0 + (w * i) / N, x1 = a0 + (w * (i + 1)) / N, y0 = top + archDrop(kind, w, u0), y1 = top + archDrop(kind, w, u1);
    for (const [s, d] of [[s0, -1], [s1, 1]] as const) b.quad(P(x0, y0, s), P(x1, y1, s), P(x1, top, s), P(x0, top, s), n(d), U0);
    const m = (y1 - y0) / (x1 - x0), L = hypot(1, m); b.quad(P(x0, y0, s0), P(x1, y1, s0), P(x1, y1, s1), P(x0, y0, s1), ax === 'z' ? [m / L, -1 / L, 0] : [0, -1 / L, m / L], U0); }
}
const dr = (u: number) => archDrop('sivri', 1, u) / -archDrop('sivri', 1, 1);   // 0…−1
function tonoz(b: Buf, f: Floor) {
  const h = f.y + (f.h ?? 0); if (!f.vault) return;
  if (typeof f.vault === 'string') { const along = f.vault, w = along === 'x' ? f.z1 - f.z0 : f.x1 - f.x0, a0 = along === 'x' ? f.z0 : f.x0, s0 = along === 'x' ? f.x0 : f.z0, s1 = along === 'x' ? f.x1 : f.z1, R = min(0.728 * w, (f.h ?? 4) - 2.45), N = 14, P = (a: number, y: number, s: number): P3 => (along === 'z' ? [a, y, s] : [s, y, a]);
    for (let i = 0; i < N; i++) { const u0 = (i / N) * 2 - 1, u1 = ((i + 1) / N) * 2 - 1, y0 = h + R * dr(u0), y1 = h + R * dr(u1), x0 = a0 + (w * i) / N, x1 = a0 + (w * (i + 1)) / N, m = (y1 - y0) / (x1 - x0), L = hypot(1, m); b.quad(P(x0, y0, s0), P(x1, y1, s0), P(x1, y1, s1), P(x0, y0, s1), along === 'z' ? [m / L, -1 / L, 0] : [0, -1 / L, m / L], U0); }
    for (let s = s0 + 2.6; s < s1 - 1.2 && s1 - s0 > 6; s += 3.2) for (let i = 0; i < N; i++) { const u0 = (i / N) * 2 - 1, u1 = ((i + 1) / N) * 2 - 1, y0 = h + R * dr(u0), y1 = h + R * dr(u1), x0 = a0 + (w * i) / N, x1 = a0 + (w * (i + 1)) / N; b.quad(P(x0, y0 - 0.12, s), P(x1, y1 - 0.12, s), P(x1, y1 - 0.12, s + 0.5), P(x0, y0 - 0.12, s + 0.5), [0, -1, 0], U0); for (const e of [s, s + 0.5]) b.quad(P(x0, y0, e), P(x1, y1, e), P(x1, y1 - 0.12, e), P(x0, y0 - 0.12, e), along === 'z' ? [0, 0, e === s ? -1 : 1] : [e === s ? -1 : 1, 0, 0], U0); }
    return; }
  const [nx, nz] = f.vault, w = (f.x1 - f.x0) / nx, d = (f.z1 - f.z0) / nz, R = min(0.62 * min(w, d), (f.h ?? 4) - 2.5), N = 12;
  for (let I = 0; I < nx; I++) for (let J = 0; J < nz; J++) { const ox = f.x0 + I * w, oz = f.z0 + J * d, S = (i: number, j: number): P3 => { const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1; return [ox + (w * i) / N, h + R * max(dr(u), dr(v)), oz + (d * j) / N]; }; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = S(i, j), c = S(i + 1, j + 1); if ((i < N / 2) === (j < N / 2)) { b.v3(a, S(i + 1, j), c, [0, -1, 0]); b.v3(a, c, S(i, j + 1), [0, -1, 0]); } else { b.v3(a, S(i + 1, j), S(i, j + 1), [0, -1, 0]); b.v3(S(i + 1, j), c, S(i, j + 1), [0, -1, 0]); } } }
}
/** İnce çubuk/zincir/kaburga: birbirini kesen iki şerit */
export function cizgi(b: Buf, p: P3, q: P3, t: number) { const d: P3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = hypot(...d) || 1, s: P3 = abs(d[1]) / L > 0.9 ? [1, 0, 0] : [-d[2] / hypot(d[0], d[2]), 0, d[0] / hypot(d[0], d[2])], u: P3 = [(s[1] * d[2] - s[2] * d[1]) / L, (s[2] * d[0] - s[0] * d[2]) / L, (s[0] * d[1] - s[1] * d[0]) / L];
  for (const [a, n] of [[s, u], [u, s]] as const) { const o = (r: P3, k: number): P3 => [r[0] + a[0] * k * t, r[1] + a[1] * k * t, r[2] + a[2] * k * t]; b.quad(o(p, -0.5), o(q, -0.5), o(q, 0.5), o(p, 0.5), n, U0); } }
/** Kapaklı kısa taş babalar ve aralarındaki zincir */
function zincir(b: Bufs, pts: [number, number][], y: number, kesme = false) { pts.forEach(([x, z], i) => { if (kesme) { b.dis.box(x, z, y, 0.52, 0.13, 0.13); b.dis.lathe(x, z, [[0.18, y + 0.52], [0, y + 0.64]], 4); } else b.dis.lathe(x, z, [[0.15, y], [0.15, y + 0.08], [0.115, y + 0.12], [0.105, y + 0.62], [0.15, y + 0.66], [0.15, y + 0.72], [0.1, y + 0.82], [0, y + 0.85]], 10);
  const n = pts[i + 1]; if (!n) return; const h = y + (kesme ? 0.45 : 0.6); let p: P3 = [x, h, z]; for (let k = 1; k <= 8; k++) { const t = k / 8, q: P3 = [x + (n[0] - x) * t, h - 0.62 * t * (1 - t) * 1.1, z + (n[1] - z) * t]; cizgi(b.demir, p, q, 0.035); p = q; } }); }
const dizi = (a: number, c: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((c - a) * i) / max(1, n));
/** İnce silme ve altındaki küçük konsollar; n: dışa yön */
function silme(b: Buf, x0: number, z0: number, x1: number, z1: number, y: number, nx: number, nz: number) { const L = hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; b.box(mx + nx * 0.08, mz + nz * 0.08, y - 0.13, 0.17, L / 2 + 0.1, 0.17, ux, uz, 5, true); b.box(mx + nx * 0.05, mz + nz * 0.05, y - 0.22, 0.09, L / 2 + 0.05, 0.1, ux, uz, 5, true); const n = max(2, round(L / 0.42)); for (let i = 0; i < n; i++) { const s = ((i + 0.5) / n) * L; b.box(x0 + ux * s + nx * 0.06, z0 + uz * s + nz * 0.06, y - 0.4, 0.18, 0.07, 0.09, ux, uz, 5, true); } }
/** Demir parmaklık: duvar yüzünde c ortalı w×h; ax: duvar yönü */
function parmak(b: Buf, ax: 'x' | 'z', c: number, w: number, y: number, h: number, at: number) { const P = (s: number, v: number): P3 => (ax === 'x' ? [s, v, at] : [at, v, s]); const n = max(3, round(w / 0.16)), m = max(2, round(h / 0.34)); for (let i = 0; i <= n; i++) { const s = c - w / 2 + (w * i) / n; cizgi(b, P(s, y), P(s, y + h), 0.028); } for (let j = 0; j <= m; j++) cizgi(b, P(c - w / 2, y + (h * j) / m), P(c + w / 2, y + (h * j) / m), 0.034); }
/** Mukarnaslı yarım kubbe: her sırası dilimli, yukarı doğru daralan basamaklar. (cx,cz) ön yüz ortası, n öne bakan yön */
function mukarnas(b: Buf, cx: number, cz: number, nx: number, nz: number, hw: number, dep: number, y0: number, y1: number, K: number, cells: number) {
  const tx = -nz, tz = nx, Rk = (t: number) => max(0.05, 1 - t ** 1.75), N = cells * 6, P = (a: number, r: number, y: number): P3 => { const s = cos(a) * r * hw, d = sin(a) * r * dep; return [cx + tx * s - nx * d, y, cz + tz * s - nz * d]; };
  const rad = (k: number, a: number) => { const t = (k + 0.5) / K, m = max(3, cells - k), f = abs(sin((a * m) / 1 + (k % 2 ? PI / 2 : 0))); return Rk(t) * (0.93 + 0.1 * f) + (k === 0 ? 0.02 : 0); };
  const face = (a: number): P3 => [-(tx * cos(a) - nx * sin(a)), -0.1, -(tz * cos(a) - nz * sin(a))];
  for (let k = 0; k < K; k++) { const a0 = y0 + ((y1 - y0) * k) / K, a1 = y0 + ((y1 - y0) * (k + 1)) / K, ym = a0 + (a1 - a0) * 0.55;
    for (let i = 0; i < N; i++) { const p = (i / N) * PI, q = ((i + 1) / N) * PI, r0 = rad(k, p), r1 = rad(k, q), s0 = k + 1 < K ? rad(k + 1, p) : 0.02, s1 = k + 1 < K ? rad(k + 1, q) : 0.02, n = face((p + q) / 2);
      b.quad(P(p, r0, a0), P(q, r1, a0), P(q, r1, ym), P(p, r0, ym), n, U0); b.quad(P(p, r0, ym), P(q, r1, ym), P(q, (r1 + s1 * 1.6) / 2.6, a1), P(p, (r0 + s0 * 1.6) / 2.6, a1), [n[0], -1, n[2]], U0); b.quad(P(p, (r0 + s0 * 1.6) / 2.6, a1), P(q, (r1 + s1 * 1.6) / 2.6, a1), P(q, s1, a1), P(p, s0, a1), [0, -1, 0], U0); } }
  // dikdörtgen nişin köşeleri: en alt sıranın altındaki dolgu
  for (let i = 0; i < N; i++) { const p = (i / N) * PI, q = ((i + 1) / N) * PI, E = (a: number): P3 => { const c = cos(a), s = sin(a), m = 1 / max(abs(c), abs(s)); return P(a, m, y0); }; b.quad(P(p, rad(0, p), y0), P(q, rad(0, q), y0), E(q), E(p), [0, -1, 0], U0); }
  // ön yüzde kemer dolgusu
  const M = 18; for (let i = 0; i < M; i++) { const ya = y0 + ((y1 - y0) * i) / M, yb = y0 + ((y1 - y0) * (i + 1)) / M, ra = Rk(i / M) * hw, rb = Rk((i + 1) / M) * hw; for (const s of [-1, 1]) { const Q = (r: number, y: number, d = 0): P3 => [cx + tx * s * r - nx * d, y, cz + tz * s * r - nz * d]; b.quad(Q(ra, ya), Q(hw, ya), Q(hw, yb), Q(rb, yb), [nx, 0, nz], U0); b.quad(Q(ra, ya), Q(rb, yb), Q(rb, yb, 0.22), Q(ra, ya, 0.22), [-tx * s, -0.6, -tz * s], U0); } }
}
/** Oyma levha: (x,z) ortası, duvar yönü ux,uz; ince kutu */
const levha = (b: Buf, x: number, z: number, y: number, h: number, hw: number, ux: number, uz: number, s: number, e = 0.05) => b.box(x, z, y, h, hw, e, ux, uz, s, true);
/** Dış mihrap çıkıntısı: yarım silindir ve üstünde dilimli yarım kubbe */
function cikinti(b: Buf, x: number, z: number, y0: number, y1: number, r: number) { b.lathe(x, z, [[r * 1.08, y0], [r * 1.08, y0 + 0.4], [r, y0 + 0.46], [r, y1 - 0.2], [r * 1.12, y1 - 0.12], [r * 1.12, y1]], 20, 5, -PI / 2, PI / 2); const N = 66, prof = [[1, 0], [1.02, 0.2], [0.93, 0.5], [0.75, 0.82], [0.48, 1.1], [0.2, 1.25], [0.01, 1.3]]; const q = (i: number, k: number): P3 => { const a = -PI / 2 + (i / N) * PI, f = 1 + 0.1 * (abs(sin(a * 11)) ** 0.6 - 0.75) * min(1, k), R = prof[k][0] * r * f; return [x + sin(a) * R, y1 + prof[k][1] * r, z + cos(a) * R]; }; for (let k = 0; k + 1 < prof.length; k++) for (let i = 0; i < N; i++) { const a = -PI / 2 + ((i + 0.5) / N) * PI; b.quad(q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1), [sin(a), 0.5, cos(a)], U0); } }

interface Win { x0: number; x1: number; z0: number; z1: number; y: number; h: number; ax: 'x' | 'z'; at?: number; arch?: boolean; kor?: 1 | -1 }
/** ax 'z': kuzey-güney duvarını delen pencere; at: parmaklığın durduğu yüz; kor: içi kapalı (+1 dışarı güney/doğu) */
const WIN: Win[] = ([
  ...[-7.86, -3.98, 3.78, 7.66].map((x): Win => ({ x0: x - 1, x1: x + 1, z0: 10, z1: 11.3, y: 0.9, h: 3.3, ax: 'z', at: 10.9, arch: true })), { x0: -0.65, x1: 0.45, z0: 10, z1: 10.8, y: 0, h: 2.7, ax: 'z', arch: true },
  ...[[-17.3, 11.3], [-13.2, 11.3], [17.3, 11.3], [21.7, 11.3]].map(([x, z]): Win => ({ x0: x - 0.55, x1: x + 0.55, z0: 9.4, z1: z, y: 0.75, h: 2.3, ax: 'z', at: 11 })), ...[[-17.3], [-13.2], [17.3], [21.7]].map(([x]): Win => ({ x0: x - 0.35, x1: x + 0.35, z0: 9.4, z1: 11.3, y: 4.6, h: 1.2, ax: 'z', arch: true })),
  ...[13, 25.6].map((x): Win => ({ x0: x - 0.6, x1: x + 0.6, z0: 8.9, z1: 11.3, y: 0.75, h: 2.3, ax: 'z', at: 11 })), ...[11.9, 14.2, 24.4, 26.8].map((x): Win => ({ x0: x - 0.3, x1: x + 0.3, z0: 10.9, z1: 11.3, y: 6.7, h: 1.3, ax: 'z', arch: true, kor: 1 })), ...[17.3, 19.5, 21.7].map((x): Win => ({ x0: x - 0.35, x1: x + 0.35, z0: 9.4, z1: 11.3, y: 7, h: 1.4, ax: 'z', arch: true })),
  { x0: -15.3, x1: -14.2, z0: 9.4, z1: 10.2, y: 0, h: 2.6, ax: 'z', arch: true }, { x0: 18.95, x1: 20.05, z0: 9.4, z1: 10.2, y: 0, h: 2.9, ax: 'z', arch: true },
  ...[4.2, 7.4].map((z): Win => ({ x0: DIS.x0, x1: -18.1, z0: z - 0.55, z1: z + 0.55, y: 0.75, h: 2.2, ax: 'x', at: -19.3 })), { x0: DIS.x0, x1: -18, z0: -5.4, z1: -4.4, y: 0.75, h: 2.1, ax: 'x', at: -19.3 }, { x0: DIS.x0, x1: -18, z0: -11.8, z1: -10.8, y: 0.9, h: 1.9, ax: 'x', at: -19.3 }, ...[-11.3, -4.9].map((z): Win => ({ x0: DIS.x0, x1: -19.2, z0: z - 0.35, z1: z + 0.35, y: 6.6, h: 1.4, ax: 'x', arch: true, kor: -1 })),
  ...[-7.9, -4.4, 4.3, 7.8].map((x): Win => ({ x0: x - 0.6, x1: x + 0.6, z0: -6.1, z1: COURT.z0, y: 0.7, h: 2.2, ax: 'z', at: -5.3 })), ...[-4, 3.2].map((z): Win => ({ x0: -10.2, x1: COURT.x0, z0: z - 0.5, z1: z + 0.5, y: 0.8, h: 2, ax: 'x', at: -9.95, kor: 1 })), ...[-3.6, 3.4].map((z): Win => ({ x0: COURT.x1, x1: 10, z0: z - 0.5, z1: z + 0.5, y: 0.8, h: 2, ax: 'x', at: 9.75, kor: -1 })),
] as Win[]);

function basamak(b: Buf, f: Floor, x0 = f.x0, x1 = f.x1, z0 = f.z0, z1 = f.z1, base?: number) { const lo = min(f.y, f.y1!), rise = abs(f.y1! - f.y), n = round(rise / 0.185), up = f.y1! > f.y, L = f.ax === 'x' ? f.x1 - f.x0 : f.z1 - f.z0; for (let i = 0; i < n; i++) { const k = up ? i : n - 1 - i, s = (i + 0.5) / n, top = lo + ((k + 0.5) / n) * rise; if (f.ax === 'x') b.box(f.x0 + L * s, (z0 + z1) / 2, base ?? lo, top - (base ?? lo), L / n / 2 + 0.015, (z1 - z0) / 2); else b.box((x0 + x1) / 2, f.z0 + L * s, base ?? lo, top - (base ?? lo), (x1 - x0) / 2, L / n / 2 + 0.015); } }
const fl = (id: string) => FLOORS.find((f) => f.id === id)!;

export function medrese(b: Bufs) {
  const ops: Op[] = [[true, DIS.x0, DIS.x1, -12, Y.dam, DIS.z0, DIS.z1], [true, PORTAL.x0, PORTAL.x1, -12, PORTAL.top, 10.6, PORTAL.z1], [true, 27.1, 33.1, -12, 0, 11.3, 13.6],
    [false, DIS.x0, COURT.x0, Y.kubbeBati, 25, -2.6, DIS.z1, 1], [false, COURT.x0, COURT.x1, REVAK.y, 25, COURT.z1, DIS.z1, 1]];
  const zone = (f: Floor): [number, number] => (f.y1 === undefined ? [f.y, f.y + f.h!] : [min(f.y, f.y1), f.h! < 0 ? -f.h! : min(f.y, f.y1) + f.h!]);
  const rooms = FLOORS.filter((f) => f.h !== undefined);
  for (const f of rooms) { const [a, c] = zone(f); ops.push([false, f.x0, f.x1, a, min(c, 25), f.z0, f.z1, f.tone === 'ic' ? 2 : 1]); }
  ops.push([false, ROOFHOLE.x0, ROOFHOLE.x1, Y.ust, 25, ROOFHOLE.z0, ROOFHOLE.z1, 1], [false, -10.6, COURT.x0, 0, 5.4, -1.15, 1.15, 1]);
  for (const w of WIN) ops.push([false, w.x0, w.x1, w.y, w.y + w.h, w.z0, w.z1, w.kor ? 3 : 1]);
  oy(ops, (t) => (t === 2 ? b.ic : t === 3 ? b.koyu : b.dis), b.dos);
  // kemerler, tonozlar, basamaklar
  for (const f of rooms) { if (f.arch) kemer(f.id.startsWith('kol') ? b.ic : b.dis, f.arch, f.arch === 'z' ? f.x0 : f.z0, f.arch === 'z' ? f.x1 : f.z1, f.arch === 'z' ? (f.id === 'eyvan' ? COURT.z0 - 0.7 : f.z0) : f.x0, f.arch === 'z' ? f.z1 : f.x1, f.y + f.h!); tonoz(b.ic, f); }
  for (const w of WIN) { const wide = w.ax === 'z' ? [w.x0, w.x1, w.z0, w.z1] : [w.z0, w.z1, w.x0, w.x1]; if (w.arch) kemer(b.dis, w.ax, wide[0], wide[1], wide[2], wide[3], w.y + w.h, 'yuvarlak'); if (w.at !== undefined) parmak(b.demir, w.ax === 'z' ? 'x' : 'z', (wide[0] + wide[1]) / 2, wide[1] - wide[0], w.y, w.h, w.at); }
  basamak(b.dos, fl('merdivenKB')); basamak(b.dos, fl('merdivenKD')); basamak(b.dos, fl('damMerdiveni'), ROOFHOLE.x0, ROOFHOLE.x1); basamak(b.dos, fl('disMerdiven'), 0, 0, 11.3, 13.6, -4); { const s = fl('merdivenBd'); basamak(b.dos, s, s.x0, s.x1, s.z0, s.z1, Y.kubbeBati - 0.2); }
  // eyvan–oda payeleri, yıldız tonoz
  for (const [x, z, r, h] of PIERS) { b.ic.box(x, z, 0, h - 1.9, r, r); b.ic.box(x, z, h - 2.05, 0.2, r + 0.09, r + 0.09, 1, 0, 5, true); b.ic.box(x, z, h - 1.9, 1.7, r * 0.8, r * 0.8); }
  { const cx = (STAR.x0 + STAR.x1) / 2, cz = (STAR.z0 + STAR.z1) / 2, hx = (STAR.x1 - STAR.x0) / 2, hz = (STAR.z1 - STAR.z0) / 2, h = 5, S = (u: number, v: number, o = 0): P3 => [cx + u * hx, h - 1.9 * min(1, (u * u + v * v) / 2) ** 0.8 - o, cz + v * hz], N = 16; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = (a: number, c: number) => S((a / N) * 2 - 1, (c / N) * 2 - 1); b.ic.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), [0, -1, 0], U0); }
    const rib = (p: [number, number], q: [number, number]) => { const n = 8, w = 0.055, L = hypot((q[0] - p[0]) * hx, (q[1] - p[1]) * hz), sx = (-(q[1] - p[1]) * hz) / L, sz = ((q[0] - p[0]) * hx) / L; for (let i = 0; i < n; i++) { const A = (t: number, s: number, o: number): P3 => { const r = S(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, o); return [r[0] + sx * s * w, r[1], r[2] + sz * s * w]; }, t0 = i / n, t1 = (i + 1) / n; b.dis.quad(A(t0, -1, 0.1), A(t1, -1, 0.1), A(t1, 1, 0.1), A(t0, 1, 0.1), [0, -1, 0], U0); for (const s of [-1, 1]) b.dis.quad(A(t0, s, 0), A(t1, s, 0), A(t1, s, 0.1), A(t0, s, 0.1), [sx * s, 0, sz * s], U0); } };
    const C: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]], I: [number, number][] = [[0, -0.42], [0.42, 0], [0, 0.42], [-0.42, 0]], M: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]]; C.forEach((c, i) => { rib(c, I[i]); rib(c, I[(i + 3) % 4]); rib(I[i], M[i]); rib([I[i][0], I[i][1]], [I[(i + 1) % 4][0], I[(i + 1) % 4][1]]); });
    b.koyu.lathe(cx, cz, [[0.3, h - 0.09], [0, h - 0.088]], 20); b.kubbeIc.lathe(cx, cz, [[0.3, h - 0.02], [0.3, h - 0.16], [0.44, h - 0.16], [0.44, h - 0.02]], 24); }
  // kubbe altları: pandantif, kasnak içi, iç kubbe; damda daireyi kareye bağlayan döşeme
  for (const d of DOMES) { const r = d.r - 0.2, N = 64, A = [...dizi(0, 2 * PI, N), ...[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, c]) => (Math.atan2(c * d.hz, a * d.hx) + 2 * PI) % (2 * PI))].sort((a, c) => a - c), sq = (a: number) => { const m = min(d.hx / max(1e-6, abs(cos(a))), d.hz / max(1e-6, abs(sin(a)))); return m; };
    for (let i = 0; i + 1 < A.length; i++) { const a = A[i], c = A[i + 1], P = (t: number, R: number, y: number): P3 => [d.x + cos(t) * R, y, d.z + sin(t) * R], q = (t: number) => d.roof - 0.05 - max(0, sq(t) - r) * 1.75; b.dos.quad(P(a, r, d.roof), P(c, r, d.roof), P(c, sq(c), d.roof), P(a, sq(a), d.roof), [0, 1, 0], U0); b.ic.quad(P(a, r, d.roof), P(c, r, d.roof), P(c, sq(c), q(c)), P(a, sq(a), q(a)), [-cos(a), -0.6, -sin(a)], U0); }
    b.kubbeIc.lathe(d.x, d.z, [[r, d.roof], [r + 0.02, d.roof + 0.3], [r - 0.12, d.roof + 0.36], [r - 0.12, d.roof + 1.05], ...dizi(0, PI / 2 - 0.02, 10).map((t): [number, number] => [(r - 0.12) * cos(t), d.roof + 1.05 + sin(t) * r * 1.02])], 40);
    // kasnağın kare kaidesi: ortası kubbenin içine açık
    { const K = 3.9, c4 = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; c4.forEach(([a, c], i) => { const [e, f] = c4[(i + 1) % 4], n: P3 = [(a + e) / 2, 0, (c + f) / 2]; b.dis.quad([d.x + a * K, d.roof, d.z + c * K], [d.x + e * K, d.roof, d.z + f * K], [d.x + e * K, d.roof + 0.5, d.z + f * K], [d.x + a * K, d.roof + 0.5, d.z + c * K], n, U0); }); for (let i = 0; i < 64; i++) { const Q = (j: number, o: boolean): P3 => { const t = (j / 64) * 2 * PI, k = o ? K / max(abs(cos(t)), abs(sin(t))) : r + 0.03; return [d.x + cos(t) * k, d.roof + 0.5, d.z + sin(t) * k]; }; b.dis.quad(Q(i, false), Q(i + 1, false), Q(i + 1, true), Q(i, true), [0, 1, 0], U0); } }
    for (const [a, c] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.dis.lathe(d.x + a * 3.3, d.z + c * 3.3, [[0.8, d.roof + 0.5], [0, d.roof + 1.25]], 4, 5, PI / 4, PI / 4 + 2 * PI); }
  // silmeler
  const E = silme.bind(null, b.dis), { x0, x1, z0, z1 } = DIS;
  E(x0, z1, COURT.x0, z1, Y.kubbeBati, 0, 1); E(COURT.x0, z1, COURT.x1, z1, REVAK.y, 0, 1); E(COURT.x1, z1, PORTAL.x0, z1, Y.dam, 0, 1); E(x0, -2.6, x0, z1, Y.kubbeBati, -1, 0); E(x0, z0, x0, -2.6, Y.dam, -1, 0); E(x0, z0, x1, z0, Y.dam, 0, -1); E(x1, z0, x1, z1, Y.dam, 1, 0);
  E(COURT.x0, COURT.z0, COURT.x1, COURT.z0, Y.ust, 0, 1); E(COURT.x0, COURT.z1, COURT.x1, COURT.z1, REVAK.y, 0, -1); E(COURT.x0, -2.6, COURT.x0, z1, Y.kubbeBati, 1, 0); E(COURT.x1, -9.7, COURT.x1, z1, Y.dam, -1, 0); E(-10.2, -9.7, 9.7, -9.7, Y.dam, 0, 1); E(x0, -2.6, -10.2, -2.6, Y.dam, 0, 1); E(-10.2, -9.7, -10.2, -2.6, Y.dam, 1, 0); E(UPCOURT.x0, UPCOURT.z1, UPCOURT.x1, UPCOURT.z1, Y.dam, 0, -1);
  E(PORTAL.x0, PORTAL.z1, PORTAL.x1, PORTAL.z1, PORTAL.top, 0, 1);
  // taç kapı: iç içe oyma kuşaklar, mukarnaslı niş, kitabe kuşağı, madalyonlar
  { const { x: px, z1: pz } = PORTAL, w = PORTAL.w / 2; mukarnas(b.dis, px, pz - 0.02, 0, 1, w, PORTAL.z1 - PORTAL.z0 - 0.05, 5, 8.3, 8, 11);
    const bant = (o: number, t: number, buf: Buf, s: number, e: number) => { const h = 8.55 + o; for (const k of [-1, 1]) levha(buf, px + k * (w + o + t / 2), pz + e / 2, 0, h + t, t / 2, 1, 0, s, e / 2 + 0.02); levha(buf, px, pz + e / 2, h, t, w + o, 1, 0, s, e / 2 + 0.02); };
    bant(0.02, 0.14, b.dis, 1, 0.1); bant(0.18, 0.34, b.oyma, 0.68, 0.05); bant(0.54, 0.08, b.dis, 1, 0.12); bant(0.64, 0.3, b.oyma2, 0.6, 0.05); bant(0.96, 0.12, b.dis, 1, 0.14);
    levha(b.oyma2, px, pz + 0.02, 9.72, 0.62, 2.3, 1, 0, 0.62, 0.05); for (const y of [9.6, 10.36]) levha(b.dis, px, pz + 0.03, y, 0.1, 2.5, 1, 0, 1, 0.08);
    for (const k of [-1, 1]) { b.oyma.lathe(px + k * 1.12, pz + 0.01, [[0.24, 7.72], [0.24, 7.721]], 3); damla(b.oyma, px + k * 1.17, 7.62, pz + 0.03, 0.25); }
    // nişin arka duvarı ve yanları
    levha(b.oyma2, px, 8.93, 2.95, 0.55, 1.45, 1, 0, 0.55, 0.05); levha(b.oyma, px, 8.93, 3.65, 1.1, 0.75, 1, 0, 0.75, 0.05); levha(b.dis, px, 8.95, 2.72, 0.14, 1.52, 1, 0, 1, 0.09); levha(b.dis, px, 8.95, 3.52, 0.1, 1.52, 1, 0, 1, 0.08); for (const k of [-1, 1]) { levha(b.oyma, px + k * (w - 0.02), 10.6, 1.5, 1.9, 0.62, 0, 1, 0.62, 0.04); levha(b.oyma2, px + k * (w - 0.02), 10.4, 4.1, 0.5, 1.3, 0, 1, 0.5, 0.04); levha(b.dis, px + k * (w - 0.2), 10.35, 0, 0.55, 1.1, 0, 1, 2, 0.22); levha(b.dis, px + k * 0.95, 8.96, 0, 2.7, 0.14, 1, 0, 1, 0.1); }
    // açık demir kapı kanatları
    for (const k of [-1, 1]) { const gx = px + k * 0.68; for (let i = 0; i <= 5; i++) cizgi(b.demir, [gx, 0.05, 8.35 - i * 0.13], [gx, 2.45, 8.35 - i * 0.13], 0.03); for (const y of [0.1, 0.9, 1.7, 2.4]) cizgi(b.demir, [gx, y, 8.35], [gx, y, 7.7], 0.05); }
    levha(b.oyma, 30.1, 13.62, -0.75, 0.55, 3, 1, 0, 0.55, 0.04); silme(b.dis, 27.1, 13.6, 33.1, 13.6, 0.02, 0, 1); zincir(b, dizi(27.3, 32.9, 3).map((x) => [x, 13.42]), 0); }
  // avlu batı duvarında mukarnaslı yüksek kapı nişi
  mukarnas(b.dis, COURT.x0 - 0.02, 0, 1, 0, 1.15, 0.78, 3.5, 5.4, 5, 8); levha(b.oyma, COURT.x0 - 0.77, 0, 2.5, 0.7, 0.85, 0, 1, 0.7, 0.03); for (const k of [-1, 1]) levha(b.oyma2, COURT.x0 + 0.03, k * 1.36, 0, 5.75, 0.2, 0, 1, 0.4, 0.04); levha(b.oyma2, COURT.x0 + 0.03, 0, 5.4, 0.4, 1.16, 0, 1, 0.4, 0.04);
  // mihrap nişlerinin çerçeveleri ve dış çıkıntılar
  for (const [x, z, w, h] of [[-14.75, 9.38, 0.55, 2.6], [19.5, 9.38, 0.55, 2.9], [-0.1, 9.98, 0.55, 2.7]]) { for (const k of [-1, 1]) levha(b.oyma2, x + k * (w + 0.2), z, 0, h + 0.35, 0.17, 1, 0, 0.36, 0.05); levha(b.oyma2, x, z, h, 0.35, w + 0.03, 1, 0, 0.36, 0.05); }
  cikinti(b.dis, -14.75, 11.3, -2.2, 3.6, 0.95); cikinti(b.dis, 19.3, 11.3, -2.2, 4.4, 0.85);
  // eyvan: selsebil, su yolu, havuz
  { const x = -0.05; kemerCerceve(b.dis, x, -13.28, 0.6, 2.2); b.koyu.quad([x - 0.45, 0.9, -13.27], [x + 0.45, 0.9, -13.27], [x + 0.45, 2, -13.27], [x - 0.45, 2, -13.27], [0, 0, 1], U0); b.dis.box(x, -12.85, 0, 0.75, 0.75, 0.42); b.su.quad([x - 0.6, 0.77, -13.2], [x + 0.6, 0.77, -13.2], [x + 0.6, 0.77, -12.55], [x - 0.6, 0.77, -12.55], [0, 1, 0], U0); b.su.quad([x - 0.2, 0.75, -12.42], [x + 0.2, 0.75, -12.42], [x + 0.2, 0.02, -12.3], [x - 0.2, 0.02, -12.3], [0, 0.2, 1], U0);
    b.su.quad([x - 0.13, 0.02, -12.3], [x + 0.13, 0.02, -12.3], [x + 0.13, 0.02, POOL.z0], [x - 0.13, 0.02, POOL.z0], [0, 1, 0], U0); for (const k of [-1, 1]) b.dos.box(x + k * 0.18, (POOL.z0 - 12.3) / 2, 0, 0.03, 0.05, (POOL.z0 + 12.3) / 2);
    const p = POOL, mx = (p.x0 + p.x1) / 2, mz = (p.z0 + p.z1) / 2, hx = (p.x1 - p.x0) / 2, hz = (p.z1 - p.z0) / 2; for (const k of [-1, 1]) { b.dis.box(mx + k * (hx - 0.16), mz, 0, 0.42, 0.16, hz); b.dis.box(mx, mz + k * (hz - 0.16), 0, 0.42, hx, 0.16); b.dis.box(mx + k * (hx - 0.14), mz, 0.42, 0.08, 0.2, hz + 0.06, 1, 0, 5, true); b.dis.box(mx, mz + k * (hz - 0.14), 0.42, 0.08, hx + 0.06, 0.2, 1, 0, 5, true); } b.su.quad([p.x0 + 0.3, 0.33, p.z0 + 0.3], [p.x1 - 0.3, 0.33, p.z0 + 0.3], [p.x1 - 0.3, 0.33, p.z1 - 0.3], [p.x0 + 0.3, 0.33, p.z1 - 0.3], [0, 1, 0], U0); }
  // tarhlar ve çevrelerindeki zincirli babalar
  for (const q of BEDS) { const mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2, hx = (q.x1 - q.x0) / 2, hz = (q.z1 - q.z0) / 2; b.toprak.box(mx, mz, 0, 0.14, hx - 0.12, hz - 0.12); for (const k of [-1, 1]) { b.dis.box(mx + k * (hx - 0.08), mz, 0, 0.2, 0.08, hz); b.dis.box(mx, mz + k * (hz - 0.08), 0, 0.2, hx, 0.08); } zincir(b, [...dizi(q.x0 + 0.1, q.x1 - 0.1, 3).map((x): [number, number] => [x, q.z0 + 0.1]), ...dizi(q.z0 + 0.1, q.z1 - 0.1, 3).slice(1).map((z): [number, number] => [q.x1 - 0.1, z]), ...dizi(q.x1 - 0.1, q.x0 + 0.1, 3).slice(1).map((x): [number, number] => [x, q.z1 - 0.1]), ...dizi(q.z1 - 0.1, q.z0 + 0.1, 3).slice(1).map((z): [number, number] => [q.x0 + 0.1, z])], 0.12); }
  // damlarda kesme babalar ve zincir
  zincir(b, dizi(-9.7, 9.5, 8).map((x) => [x, COURT.z0 - 0.14]), Y.ust); zincir(b, [...dizi(15.05, 15.05, 0).map((x): [number, number] => [x, -3.75]), ...dizi(-3.75, -13.1, 4).slice(1).map((z): [number, number] => [15.05, z]), ...dizi(15.05, 26.05, 4).slice(1).map((x): [number, number] => [x, -13.1]), ...dizi(-13.1, -3.75, 4).slice(1).map((z): [number, number] => [26.05, z]), ...dizi(26.05, 15.05, 4).slice(1).map((x): [number, number] => [x, -3.75])], Y.dam, true);
  zincir(b, dizi(9.9, 28.1, 8).map((x) => [x, 11.12]), Y.dam, true); zincir(b, dizi(9.85, 9.85, 0).concat().map((x): [number, number] => [x, -9.5]).concat(dizi(-6, 11, 7).map((z): [number, number] => [9.85, z])), Y.dam, true); zincir(b, dizi(-19.4, -10, 4).map((x) => [x, 11.12]), Y.kubbeBati, true); zincir(b, dizi(-9.95, 9.5, 8).map((x) => [x, -9.86]), Y.dam, true);
  // türbe: yeşil örtülü sanduka
  { const t = TOMB, x = (t.x0 + t.x1) / 2, z = (t.z0 + t.z1) / 2, hx = (t.x1 - t.x0) / 2, hz = (t.z1 - t.z0) / 2; b.dis.box(x, z, 0, 0.3, hx, hz); b.yesil.box(x, z, 0.3, 0.55, hx - 0.12, hz - 0.12); const q = (s: number, k: number, y: number): P3 => [x + s * (hx - 0.12), y, z + k * (hz - 0.12)]; for (const k of [-1, 1]) b.yesil.quad(q(-1, k, 0.85), q(1, k, 0.85), [x + hx - 0.12, 1.3, z], [x - hx + 0.12, 1.3, z], [0, 0.7, k], U0); for (const s of [-1, 1]) b.yesil.v3(q(s, -1, 0.85), q(s, 1, 0.85), [x + s * (hx - 0.12), 1.3, z], [s, 0, 0]); b.dis.box(x - hx + 0.12, z, 0.3, 1.2, 0.05, 0.2); b.dis.lathe(x - hx + 0.12, z, [[0.1, 1.5], [0.2, 1.56], [0.2, 1.72], [0.12, 1.8], [0, 1.82]], 12); }
}
function damla(b: Buf, x: number, y: number, z: number, r: number) { const N = 22, P = (i: number): P3 => { const a = (i / N) * 2 * PI, k = r * (1 - 0.3 * max(0, cos(a)) ** 3); return [x + sin(a) * k, y + cos(a) * r * 1.45 + (cos(a) > 0.95 ? r * 0.25 : 0), z + 0.06]; }; for (let i = 0; i < N; i++) { const p = P(i), q = P(i + 1); b.v3([x, y, z + 0.09], p, q, [0, 0, 1], 0.6); b.quad(p, q, [q[0], q[1], z - 0.05], [p[0], p[1], z - 0.05], [p[0] - x, p[1] - y, 0], U0); } }
function kemerCerceve(b: Buf, x: number, z: number, hw: number, h: number) { for (const k of [-1, 1]) b.box(x + k * hw, z, 0.75, h - 1.3, 0.1, 0.1); const N = 10; for (let i = 0; i < N; i++) { const u = ((i + 0.5) / N) * 2 - 1, y = h + archDrop('sivri', hw * 2, u); b.box(x + u * hw, z, y - 0.12, 0.24, hw / N + 0.03, 0.1, 1, 0, 5, true); } }

/** Alt evler, sokaklar, abbara: yürünen aşağı yol */
export const KAPILAR: P3[] = [[-6, Y.cadde, 29], [22, Y.cadde, 29], [-3, Y.ev, 18.6], [24, Y.ev, 18.6]];
export function asagi(b: Bufs) {
  const A = STAIR_A, B = STAIR_B, ops: Op[] = [[true, -46, 60, -22, Y.cadde, 29, 37], [true, -24, 36, -22, Y.ev, 18.6, 29], [true, -24, 36, -14, Y.sokak, 11.2, 18.6], [false, A.x0, A.x1, Y.cadde, 5, A.z0, A.z1, 0], [true, ABBARA.x0, ABBARA.x1, Y.ev, ABBARA.y, ABBARA.z0, ABBARA.z1], [false, A.x0, A.x1, Y.cadde, -4.3, ABBARA.z0, ABBARA.z1, 0]];
  const W: { x: number; y: number; h: number; w: number; z: number }[] = [], r = rng(11);
  for (const [z, y, xs] of [[29, Y.cadde, [-21, -17.5, -13, -9.5, -2, 1.5, 4.8, 14, 17.5, 26, 29.5, 33]], [18.6, Y.ev, [-21, -17, -7, 1, 4.5, 8, 13, 17, 20.5, 28, 32]]] as [number, number, number[]][]) for (const x of xs) W.push({ x, y: y + 0.95, h: 1.75, w: 0.95 + r() * 0.15, z });
  for (const [x, z, y] of [[7.25, 28.5, -5], [11.35, 28.5, -5], [9.3, 28.5, -3.95]]) W.push({ x, y, h: 1.05, w: 0.62, z });
  for (const w of W) ops.push([false, w.x - w.w / 2, w.x + w.w / 2, w.y, w.y + w.h, w.z - 0.28, w.z, 3]);
  oy(ops, (t) => (t === 3 ? b.koyu : b.dis), b.dos);
  for (const w of W) { kemer(b.dis, 'z', w.x - w.w / 2, w.x + w.w / 2, w.z - 0.28, w.z, w.y + w.h, 'yuvarlak'); parmak(b.demir, 'x', w.x, w.w, w.y, w.h, w.z - 0.08); b.dis.box(w.x, w.z + 0.04, w.y - 0.12, 0.12, w.w / 2 + 0.12, 0.07, 1, 0, 5, true); }
  kemer(b.dis, 'z', A.x0, A.x1, ABBARA.z0, ABBARA.z1, -4.3);
  basamak(b.dos, fl('merdivenA'), A.x0, A.x1, A.z0, A.z1, -11); basamak(b.dos, fl('merdivenB'));
  silme(b.dis, -24, 29, A.x0, 29, Y.ev, 0, 1); silme(b.dis, A.x1, 29, 36, 29, Y.ev, 0, 1); silme(b.dis, -24, 18.6, B.x0, 18.6, Y.sokak, 0, 1); silme(b.dis, B.x1, 18.6, 36, 18.6, Y.sokak, 0, 1); silme(b.dis, ABBARA.x0, ABBARA.z1, ABBARA.x1, ABBARA.z1, ABBARA.y, 0, 1); silme(b.dis, ABBARA.x0, ABBARA.z0, ABBARA.x1, ABBARA.z0, ABBARA.y, 0, -1);
  zincir(b, dizi(-23.8, 7.7, 12).map((x) => [x, 28.84]), Y.ev, true); zincir(b, dizi(12.4, 35.8, 9).map((x) => [x, 28.84]), Y.ev, true); zincir(b, dizi(-23.8, -12.3, 4).map((x) => [x, 18.44]), Y.sokak); zincir(b, dizi(-9.3, 35.8, 15).map((x) => [x, 18.44]), Y.sokak);
  b.dis.box(5, 37.25, -14, 5.2, 41, 0.25); b.dis.box(5, 37.25, -8.8, 0.1, 41, 0.32, 1, 0, 5, true); for (const x of [-30.3, 40.3]) zincir(b, dizi(29.4, 36.7, 4).map((z) => [x, z]), Y.cadde);
}

/** Çevredeki evler (gidilemez): kutu gövde, güneye bakan kemerli pencereler, silme. zemin: arazi yüksekliği */
export function cevre(b: Bufs, zemin: (x: number, z: number) => number, low: boolean) {
  const r = rng(77), ev = (x: number, z: number, w: number, d: number, top: number, base: number) => { const k = 0.86 + r() * 0.22; b.ev.tint = [k, k * (0.96 + r() * 0.04), k * (0.9 + r() * 0.07)]; b.ev.box(x, z, base, top - base, w / 2, d / 2); b.ev.box(x, z + d / 2, top - 0.2, 0.26, w / 2 + 0.12, 0.14, 1, 0, 5, true); const kat = max(1, Math.floor((top - max(base + 1, zemin(x, z + d / 2 + 0.5))) / 3.3)); for (let q = 0; q < min(3, kat); q++) { const y = top - 3.1 * (q + 1) + 0.75, n = max(1, Math.floor(w / 2.4)); for (let i = 0; i < n; i++) { if (r() < 0.18) continue; pencere(x - w / 2 + ((i + 0.5) * w) / n, y, z + d / 2 + 0.015, 0, 1); } } for (const s of [-1, 1]) for (let i = 0; i < 2; i++) if (r() < 0.6) pencere(x + s * (w / 2 + 0.015), top - 2.3, z - d / 4 + (i * d) / 2, s, 0); if (r() < 0.45) b.ev.box(x + (r() - 0.5) * w * 0.5, z - d * 0.2, top, 2.5, w * 0.2, d * 0.24); };
  const pencere = (x: number, y: number, z: number, nx: number, nz: number) => { const N = 6, w = 0.5, h = 1.15, P = (s: number, v: number, o = 0): P3 => [x + nz * s + nx * o, y + v, z - nx * s + nz * o]; b.koyu.quad(P(-w, 0), P(w, 0), P(w, h), P(-w, h), [nx, 0, nz], U0); for (let i = 0; i < N; i++) { const a = (i / N) * PI, c = ((i + 1) / N) * PI; b.koyu.v3(P(0, h), P(cos(a) * w, h + sin(a) * w), P(cos(c) * w, h + sin(c) * w), [nx, 0, nz]); if (!low) b.ev.quad(P(cos(a) * w, h + sin(a) * w, 0.05), P(cos(c) * w, h + sin(c) * w, 0.05), P(cos(c) * (w + 0.16), h + sin(c) * (w + 0.16), 0.05), P(cos(a) * (w + 0.16), h + sin(a) * (w + 0.16), 0.05), [nx, 0, nz], U0); } if (!low) for (const s of [-1, 1]) b.ev.quad(P(s * w, 0, 0.05), P(s * (w + 0.16), 0, 0.05), P(s * (w + 0.16), h, 0.05), P(s * w, h, 0.05), [nx, 0, nz], U0); };
  const row = (x0: number, x1: number, z: number, d: number, top: (x: number) => number) => { let x = x0; while (x < x1 - 5) { const w = min(x1 - x, 7 + r() * 6); if (r() > 0.1) ev(x + w / 2, z + (r() - 0.5) * 2, w - 0.02, d, top(x + w / 2) + r() * 1.6, min(zemin(x, z + d / 2), zemin(x + w, z + d / 2), top(x)) - 3); x += w + (r() < 0.3 ? 2.4 : 0); } };
  // yolların iki ucunu kapatan evler
  ev(-29.5, 15, 10.9, 8, 2.2, -14); ev(-31, 24, 13.9, 9.6, -2.2, -16); ev(41.5, 15, 10.9, 8, 1.6, -16); ev(43, 24, 13.9, 9.6, -1.9, -18);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -12 + i * 14, a = s < 0 ? -150 : 52, c = s < 0 ? -38 : 150; row(a, c, z, 9, (x) => zemin(x, z - 5) + 2.6); }
  row(-34, -21, -6, 9, (x) => zemin(x, -11) + 1.5); row(36, 50, -4, 9, (x) => zemin(x, -9) + 1.5);
  row(-60, 78, 43.6, 9, (x) => min(-9.9, zemin(x, 40) + 4.5)); for (const z of [-27, -40]) row(-90, 100, z, 8, (x) => zemin(x, z - 4) + 1.6);
}
