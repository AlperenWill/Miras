/** Oylum Höyük — kütleler: saray duvarları, kapı ve çit, kabin, köy evleri, bazilika örtüsü, kazı gereçleri. Kaynaklar: docs/OYLUM.md */
import { Buf, type P3 } from '../shared/archgeo';
import { n2, rng } from '../shared/grid';
import { CIZGI, EVLER, KABIN, KAPI, KULUBE, SARAY, TABAN, duvarlar, groundY, kazi, natural, nearestOn, PATIKA, type V2 } from './site';
const { PI, abs, cos, hypot, sin, max, min } = Math;
export type Kova = 'kerpic' | 'ust' | 'demir' | 'beyaz' | 'ev' | 'ortu' | 'celik' | 'cam' | 'panel' | 'ahsap' | 'dosem';
export type Kovalar = Record<Kova, Buf>;
export const kovalar = (): Kovalar => ({ kerpic: new Buf(true), ust: new Buf(true), demir: new Buf(), beyaz: new Buf(), ev: new Buf(true), ortu: new Buf(true), celik: new Buf(), cam: new Buf(), panel: new Buf(), ahsap: new Buf(), dosem: new Buf() });
/** İki nokta arasında ince çubuk */
export function cubuk(b: Buf, a: P3, c: P3, r: number) {
  if (hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) < 1e-3) return;
  const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = hypot(d[0], d[1], d[2]) || 1, w = d.map((v) => v / l), s = abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let u = [w[1] * s[2] - w[2] * s[1], w[2] * s[0] - w[0] * s[2], w[0] * s[1] - w[1] * s[0]]; const m = hypot(u[0], u[1], u[2]); u = u.map((v) => v / m); const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], N = 6;
  for (let i = 0; i < N; i++) { const q = (t: number): P3 => [u[0] * cos(t) + v[0] * sin(t), u[1] * cos(t) + v[1] * sin(t), u[2] * cos(t) + v[2] * sin(t)], A = q((i / N) * 2 * PI), B = q(((i + 1) / N) * 2 * PI), P = (o: P3, k: P3): P3 => [o[0] + k[0] * r, o[1] + k[1] * r, o[2] + k[2] * r]; b.quad(P(a, A), P(a, B), P(c, B), P(c, A), A, [0, 0, 0.1, 0, 0.1, l, 0, l], [A, B, B, A]); }
}

/** Kerpiç saray duvarları: kırık üst kenarlı, tuğla örgülü (doku: 1,6 m = 4 kerpiç) */
export function saray(b: Kovalar) {
  const K = 1.6, y0 = TABAN[3] - 0.1;
  for (const w of duvarlar) { const vx = w.b[0] - w.a[0], vz = w.b[1] - w.a[1], l = hypot(vx, vz), ux = vx / l, uz = vz / l, n = Math.ceil(l / 0.4), H = SARAY.kalin / 2;
    const P = (s: number, q: number): V2 => [w.a[0] + ux * s - uz * q, w.a[1] + uz * s + ux * q], top = (s: number, q: number) => { const [x, z] = P(s, q), t = TABAN[3] + SARAY.yuk + 0.16 * n2(x * 0.9, z * 0.9) + 0.07 * n2(x * 3, z * 3) - (abs(q) > H - 0.05 ? 0.09 + 0.08 * n2(x * 4, z * 4) : 0); return min(t, natural(x, z) + 0.02); };
    const Q = [-H, -H + 0.12, -0.45, 0, 0.45, H - 0.12, H];
    for (let i = 0; i < n; i++) { const a = (l * i) / n, c = (l * (i + 1)) / n, v = 0.92 + 0.1 * n2(a * 1.7 + w.a[0], w.a[1]); b.kerpic.tint = [v, v * 0.98, v * 0.95]; b.ust.tint = [0.45 * v, 0.33 * v, 0.24 * v];
      for (const s of [-1, 1]) { const [x0, z0] = P(a, H * s), [x1, z1] = P(c, H * s), t0 = top(a, H * s), t1 = top(c, H * s); if (max(t0, t1) < y0) continue; b.kerpic.quad([x0, y0, z0], [x1, y0, z1], [x1, t1, z1], [x0, t0, z0], [-uz * s, 0, ux * s], [a / K, 0, c / K, 0, c / K, (t1 - y0) / K, a / K, (t0 - y0) / K]); }
      for (let j = 1; j < Q.length; j++) { const g = (s: number, q: number): P3 => { const [x, z] = P(s, q); return [x, top(s, q), z]; }; b.ust.quad(g(a, Q[j - 1]), g(c, Q[j - 1]), g(c, Q[j]), g(a, Q[j]), [0, 1, 0], [a / K, Q[j - 1] / 4.8, c / K, Q[j - 1] / 4.8, c / K, Q[j] / 4.8, a / K, Q[j] / 4.8]); } }
    for (const e of [0, l]) for (let j = 1; j < Q.length; j++) { const [x0, z0] = P(e, Q[j - 1]), [x1, z1] = P(e, Q[j]); b.kerpic.quad([x0, y0, z0], [x1, y0, z1], [x1, top(e, Q[j]), z1], [x0, top(e, Q[j - 1]), z0], [ux * (e ? 1 : -1), 0, uz * (e ? 1 : -1)], [Q[j - 1] / K, 0, Q[j] / K, 0, Q[j] / K, (top(e, Q[j]) - y0) / K, Q[j - 1] / K, (top(e, Q[j - 1]) - y0) / K]); } }
}

/** Kazı alanının üstüne serilen beyaz koruma örtüleri: merkez, yarı boyutlar, açı */
const ORTU: [number, number, number, number, number][] = [[-78.6, -26, 2.2, 1.2, 0.88], [-71, -3.8, 1.9, 1.1, 0.88], [-61, 3.6, 2, 0.9, 0], [-55.2, -26, 0.9, 2.2, 0], [-52, -15.6, 1.8, 0.8, 0.1], [-44.4, -17, 0.9, 1.8, 0], [-66.6, -14, 1, 1.7, 0.1], [-56.2, -3, 1, 1.8, 0], [-81.5, -7.5, 1.7, 1.2, 0.5]];
export function ortuler(b: Kovalar) {
  ORTU.forEach(([cx, cz, hu, hv, t], k) => { const n = 14, m = 10, c = cos(t), s = sin(t), P = (i: number, j: number): P3 => { const u = (i / n - 0.5) * 2 * hu * (1 + 0.08 * n2(j * 0.5, k)), v = (j / m - 0.5) * 2 * hv * (1 + 0.1 * n2(i * 0.5, k + 9)), x = cx + u * c - v * s, z = cz + u * s + v * c; let y = kazi(x, z).y; for (const [a, d] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) y = max(y, kazi(x + a, z + d).y - 0.45); return [x, y + 0.1 + 0.06 * n2(x * 2.4, z * 2.4) + 0.04 * abs(n2(x * 6, z * 1.5)), z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = 0.9 + 0.12 * n2(i * 0.7 + k, j * 0.7); const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], hh = q.map((c) => c[1]); if (max(...hh) - min(...hh) > 0.45) continue; b.ortu.tint = [v, v * 0.98, v * 0.93]; b.ortu.quad(q[0], q[1], q[2], q[3], [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); } });
}

/** Kapı: siyah iki kanat, iki güneşli aydınlatma direği, beyaz kabin, tabela; höyüğün eteğinde tel çit */
export function giris(b: Kovalar) {
  const dx = PATIKA[1][0] - PATIKA[0][0], dz = PATIKA[1][1] - PATIKA[0][1], l = hypot(dx, dz), ux = dx / l, uz = dz / l, vx = -uz, vz = ux, G = (a: number, c: number): V2 => [KAPI[0] + ux * a + vx * c, KAPI[1] + uz * a + vz * c];
  const dik = (p: V2, h: number, r: number, k: Buf) => { const y = groundY(...p); cubuk(k, [p[0], y - 0.3, p[1]], [p[0], y + h, p[1]], r); return y; };
  for (const s of [-1, 1]) { const o = G(0, 2.3 * s); dik(o, 2.3, 0.07, b.demir); const uc = G(2.1, 2.45 * s), ya = groundY(...o) + 0.12, yb = groundY(...uc) + 0.12, L = 9;
    for (const h of [0, 1, 2.05]) cubuk(b.demir, [o[0], max(ya, yb) + h, o[1]], [uc[0], max(ya, yb) + h, uc[1]], 0.028); for (let i = 0; i <= L * 2; i++) { const f = i / (L * 2), x = o[0] + (uc[0] - o[0]) * f, z = o[1] + (uc[1] - o[1]) * f; cubuk(b.demir, [x, max(ya, yb), z], [x, max(ya, yb) + 2.05, z], 0.011); }
    const p = G(-0.6, 4.1 * s), y = groundY(...p); b.beyaz.box(p[0], p[1], y - 0.3, 2.2, 0.24, 0.24, ux, uz); b.panel.box(p[0], p[1], y + 1.9, 2.5, 0.2, 0.2, ux, uz); b.beyaz.box(p[0], p[1], y + 4.4, 0.08, 0.24, 0.24, ux, uz); cubuk(b.demir, [p[0], y + 4.4, p[1]], [p[0], y + 4.9, p[1]], 0.03); }
  const [kx, kz] = KABIN, ky = max(groundY(kx - 2, kz), groundY(kx + 2, kz)) + 0.1; b.beyaz.box(kx, kz, ky - 0.8, 3.4, 3, 1.25, 0.9, 0.43); b.demir.box(kx, kz, ky + 2.6, 0.12, 3.15, 1.4, 0.9, 0.43); b.panel.box(kx - 0.43 * 1.27, kz + 0.9 * 1.27, ky + 0.1, 2, 0.42, 0.03, 0.9, 0.43); b.panel.box(kx + 1.6 * 0.9 - 0.43 * 1.27, kz + 1.6 * 0.43 + 0.9 * 1.27, ky + 1, 0.85, 0.5, 0.03, 0.9, 0.43);
  const t = G(0.2, -6), ty = groundY(...t); for (const q of [-0.6, 0.6]) dik([t[0] + vx * q, t[1] + vz * q], 1.7, 0.04, b.demir); b.beyaz.box(t[0], t[1], ty + 0.85, 0.85, 0.75, 0.025, vx, vz);
  // çit
  const N = CIZGI.length; for (let i = 0; i < N; i++) { const a = CIZGI[i], c = CIZGI[(i + 1) % N], L = hypot(c[0] - a[0], c[1] - a[1]), n = Math.ceil(L / 3.2); let o: P3 | null = null; for (let k = 0; k <= n; k++) { const x = a[0] + ((c[0] - a[0]) * k) / n, z = a[1] + ((c[1] - a[1]) * k) / n; if (nearestOn(PATIKA, x, z).d < 2.4 || EVLER.some((e) => hypot(e[0] - x, e[1] - z) < 7)) { o = null; continue; } const y = natural(x, z), p: P3 = [x, y, z]; cubuk(b.demir, [x, y - 0.2, z], [x, y + 1.5, z], 0.025); if (o) for (const h of [0.35, 0.7, 1.05, 1.42]) cubuk(b.celik, [o[0], o[1] + h, o[2]], [x, y + h, z], 0.006); o = p; } }
  const [hx, hz] = KULUBE, hy = groundY(hx, hz) - 0.1; b.panel.box(hx + 1.3, hz, hy, 2, 0.45, 0.04, 0, 1); b.ev.tint = [0.42, 0.75, 0.68]; b.ev.box(hx, hz, hy, 2.6, 1.6, 1.25); b.ev.tint = [0.7, 0.68, 0.64]; b.ev.box(hx, hz, hy + 2.6, 0.12, 1.8, 1.45, 1, 0, 5, true);
}

/** Köy: evler OpenStreetMap ayak izlerinden; yükseklik ve renkler temsilî */
export function koy(b: Kovalar, low: boolean) {
  const r = rng(17); for (const [x, z, a, c, t] of EVLER) { const d = hypot(x, z); if (low && d > 520) { r(); continue; } const y = natural(x, z), buyuk = a > 14, bz = x > -290 && x < -215 && z > 235 && z < 285; if (bz) continue; const h = buyuk ? 6 : r() < 0.25 ? 6 : 3.2, v = 0.4 + r() * 0.24, w = r(), ux = cos(t), uz = sin(t);
    b.ev.tint = w < 0.62 ? [v, v * 0.98, v * 0.94] : w < 0.82 ? [v * 0.86, v * 0.78, v * 0.66] : [v * 0.66, v * 0.64, v * 0.6]; b.ev.box(x, z, y - 1.5, h + 1.5, a, c, ux, uz);
    b.ev.tint = [0.58, 0.55, 0.51]; b.ev.box(x, z, y + h, 0.18, a + 0.25, c + 0.25, ux, uz, 5, true); if (d > 420 || buyuk) continue;
    b.ev.tint = [0.12, 0.13, 0.15]; for (let f = 0; f < h - 1; f += 3) for (const s of [-1, 1]) { for (let q = -a + 1.3; q < a - 0.8; q += 2.7) b.ev.box(x + ux * q - uz * (c + 0.02) * s, z + uz * q + ux * (c + 0.02) * s, y + f + (f === 0 && q < -a + 1.5 && s > 0 ? 0 : 1), f === 0 && q < -a + 1.5 && s > 0 ? 2.1 : 1.15, 0.5, 0.04, ux, uz); }
    if (w < 0.4) { b.ev.tint = [0.8, 0.8, 0.8]; b.ev.box(x + ux * a * 0.5, z + uz * a * 0.5, y + h + 0.8, 1, 0.5, 0.5, ux, uz, 5, true); } }
}
/** Mozaikli Bazilika'nın koruma örtüsü: tonoz çatı, camlı uçlar, taş döşeli ön alan (ayak izi OpenStreetMap, yükseklik tahmin) */
export const BAZ = { x: -253.5, z: 259.5, a: 27, b: 13.5, h: 11 };
export function bazilika(b: Kovalar) {
  const { x, z, a, b: w, h } = BAZ, y = natural(x, z), N = 22, Q = (i: number, e = 0): [number, number] => { const t = PI * (i / N); return [-cos(t) * (w + e), sin(t) ** 0.8 * (h + e)]; };
  for (let i = 0; i < N; i++) { const [z0, y0] = Q(i), [z1, y1] = Q(i + 1), n: P3 = [0, z1 - z0, -(y1 - y0)]; b.celik.quad([x - a, y + y0, z + z0], [x + a, y + y0, z + z0], [x + a, y + y1, z + z1], [x - a, y + y1, z + z1], n, [0, 0, 1, 0, 1, 1, 0, 1]);
    for (const s of [-1, 1]) { b.cam.quad([x + (a - 0.4) * s, y, z + z0], [x + (a - 0.4) * s, y, z + z1], [x + (a - 0.4) * s, y + y1, z + z1], [x + (a - 0.4) * s, y + y0, z + z0], [s, 0, 0], [0, 0, 1, 0, 1, 1, 0, 1]); if (i % 2 === 0) cubuk(b.beyaz, [x + (a - 0.3) * s, y, z + z0], [x + (a - 0.3) * s, y + y0, z + z0], 0.09); } }
  for (const s of [-1, 1]) for (const k of [2.6, 5.2, 7.8]) { const d = w * Math.sqrt(max(0, 1 - (k / h) ** 2.5)); cubuk(b.beyaz, [x + (a - 0.3) * s, y + k, z - d], [x + (a - 0.3) * s, y + k, z + d], 0.08); }
  for (let k = -4; k <= 4; k++) for (let i = 0; i < N; i++) { const [z0, y0] = Q(i, 0.12), [z1, y1] = Q(i + 1, 0.12); cubuk(b.beyaz, [x + k * 6.5, y + y0, z + z0], [x + k * 6.5, y + y1, z + z1], 0.09); }
  b.dosem.box(x + a + 9, z, y - 1.2, 1.35, 9, 12); 
}

/** Kazı gereçleri: el arabaları, merdiven, kovalar, kazma-kürek, ip ve kazıklar */
export function gerecler(b: Kovalar) {
  const araba = (x: number, z: number, t: number) => { const y = groundY(x, z), c = cos(t), s = sin(t), P = (u: number, h: number, v: number): P3 => [x + u * c - v * s, y + h, z + u * s + v * c]; const A = [P(-0.35, 0.36, -0.2), P(0.3, 0.32, -0.2), P(0.3, 0.32, 0.2), P(-0.35, 0.36, 0.2)], T = [P(-0.5, 0.66, -0.34), P(0.62, 0.64, -0.34), P(0.62, 0.64, 0.34), P(-0.5, 0.66, 0.34)];
    b.celik.quad(A[0], A[1], A[2], A[3], [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n: P3 = [A[i][0] + A[j][0] - 2 * x, 0, A[i][2] + A[j][2] - 2 * z]; b.celik.quad(A[i], A[j], T[j], T[i], n, [0, 0, 1, 0, 1, 1, 0, 1]); b.celik.quad(A[i], A[j], T[j], T[i], [-n[0], 0, -n[2]], [0, 0, 1, 0, 1, 1, 0, 1]); }
    for (const v of [-0.27, 0.27]) { cubuk(b.demir, P(0.75, 0.2, v * 0.3), P(-0.3, 0.34, v), 0.018); cubuk(b.demir, P(-0.3, 0.34, v), P(-1.05, 0.62, v * 1.1), 0.018); cubuk(b.demir, P(-0.3, 0.34, v), P(-0.36, 0, v), 0.018); } for (let i = 0; i < 12; i++) { const q = (k: number) => P(0.75 + cos((k / 12) * 2 * PI) * 0.19, 0.2 + sin((k / 12) * 2 * PI) * 0.19, 0); cubuk(b.demir, q(i), q(i + 1), 0.035); } };
  araba(-43.6, -38.5, 0.7); araba(-59, -31, 2.4); araba(-68.6, -26.5, 0.4);
  const merdiven = (x: number, z: number, t: number, h: number) => { const y = groundY(x, z), c = cos(t), s = sin(t), P = (u: number, k: number): P3 => [x + c * u - s * k * 0.28, y + k, z + s * u + c * k * 0.28]; for (const u of [-0.22, 0.22]) cubuk(b.celik, P(u, 0), P(u, h), 0.03); for (let k = 0.3; k < h; k += 0.3) cubuk(b.celik, P(-0.22, k), P(0.22, k), 0.018); };
  merdiven(-50, 4.6, 0, 5.2);
  const kova = (x: number, z: number) => { const y = groundY(x, z); b.panel.lathe(x, z, [[0.11, y], [0.15, y + 0.28], [0.14, y + 0.28], [0.1, y + 0.03], [0, y + 0.03]], 12); };
  for (const [x, z] of [[-46.6, -19], [-46.2, -18.6], [-56.6, -11.8], [-57.2, -12.1], [-72.2, -8.4], [-46, -8], [-65.8, -25.8]]) kova(x, z);
  const sap = (x: number, z: number, x1: number, z1: number, u = 0) => { const y = groundY(x, z) + 0.03, y1 = groundY(x1, z1) + 0.05 + u; cubuk(b.ahsap, [x, y, z], [x1, y1, z1], 0.017); b.demir.box(x1, z1, y1 - 0.02, 0.05, 0.2, 0.05, (z1 - z), -(x1 - x), 5, true); };
  sap(-46.7, -17, -46.1, -16.1); sap(-57.4, -5.6, -56.8, -4.8); sap(-65.5, -21, -66.3, -20.4); sap(-45.6, -9, -46.4, -8.4);
  // plan kareleri: kazıklar ve ip (kazı kenarının üstünde)
  const K: V2[] = []; for (let x = -84; x <= -41; x += 5) K.push([x, 7.2]); for (let z = 2; z >= -26; z -= 5) K.push([-40.9, z]); K.forEach((p, i) => { const y = natural(...p); cubuk(b.ahsap, [p[0], y - 0.1, p[1]], [p[0], y + 0.75, p[1]], 0.022); if (i) { const q = K[i - 1], z = natural(...q); if (hypot(q[0] - p[0], q[1] - p[1]) < 7) cubuk(b.beyaz, [q[0], z + 0.62, q[1]], [p[0], y + 0.62, p[1]], 0.006); } });
}
export type Yer = { p: P3; s: P3; r: P3 };
/** Kum torbaları, bazalt taşlar, taş temel dizileri */
export function taslar(low: boolean) {
  const r = rng(29), torba: Yer[] = [], tas: Yer[] = [], koy_ = (L: Yer[], x: number, z: number, s: P3, up = 0.3) => L.push({ p: [x, groundY(x, z) + s[1] * up, z], s, r: [r() * 0.3, r() * 6.3, r() * 0.3] });
  for (const [cx, cz, hu, hv, t] of ORTU) for (let i = 0; i < 9; i++) { const q = r() * 4, u = q < 2 ? (r() * 2 - 1) * hu : (q < 3 ? -1 : 1) * hu, v = q < 2 ? (q < 1 ? -1 : 1) * hv : (r() * 2 - 1) * hv; koy_(torba, cx + u * cos(t) - v * sin(t), cz + u * sin(t) + v * cos(t), [0.52, 0.2, 0.34], 0.6); }
  // taş temelli tek odalı yapı (orta düzlük) ve kuzey yamaçtaki bazalt dizileri
  const dizi = (a: V2, b: V2, k = 0.42) => { const l = hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += k * 0.62) for (const o of [-0.22, 0.22]) { const f = s / l, x = a[0] + (b[0] - a[0]) * f - ((b[1] - a[1]) / l) * o, z = a[1] + (b[1] - a[1]) * f + ((b[0] - a[0]) / l) * o, m = k * (0.75 + r() * 0.5); koy_(tas, x, z, [m, m * 0.75, m * 0.85]); } };
  dizi([-62.8, -0.2], [-62.8, 2.4]); dizi([-58, 0.4], [-61.8, 0.4]); dizi([-55.2, -20], [-55.2, -14]); dizi([-46, -37.5], [-56, -39], 0.6); dizi([-60, -37], [-70, -38.5], 0.7);
  for (let i = 0; i < (low ? 500 : 1300); i++) { const a = r() * 6.3, d = 28 + r() * 130, x = -50 + cos(a) * d, z = -20 + sin(a) * d; if (nearestOn(PATIKA, x, z).d < 2.4) continue; const m = 0.12 + r() ** 3 * 0.75; koy_(tas, x, z, [m, m * 0.7, m * 0.9], 0.15); }
  for (let i = 0; i < 90; i++) { const x = -86 + r() * 44, z = -34 + r() * 40, k = kazi(x, z); if (k.t === 'taban') { const m = 0.05 + r() * 0.16; koy_(tas, x, z, [m, m * 0.7, m]); } }
  return { torba, tas };
}
