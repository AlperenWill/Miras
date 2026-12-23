/**
 * Kırmızı Medrese — yapının kütlesi: odalar, kemerler, kubbe geçişleri, avlu cepheleri, sur duvarı, türbe, kuzey temelleri ve çevre.
 * Plan rölöveden, yükseklikler fotoğraflardan tahmindir (docs/CIZRE.md).
 */
import { Buf, archDrop, archU, face, type Frame, type Hole, type P3 } from '../shared/archgeo';
import { rng } from '../shared/grid';
import { AVLU, BASAMAK, DIS, EVLER, GECIT, HAVUZ, INIS, KULELER, KUYU, KUZEY, NAMAZGAH, ODALAR, SOKAK, TEMEL, TKAPI, TURBE, TURBE_DIS, YATAK, YOLLAR, natural, nearestOn, type Gecit, type Oda, type V2 } from './site';
const { PI, abs, cos, floor, hypot, max, min, round, sign, sin, sqrt, tan } = Math;
export type Kova = 'tugla' | 'bazalt' | 'doseme' | 'acik' | 'siva' | 'dam' | 'tas' | 'ahsap' | 'hali' | 'haliK' | 'demir' | 'isik' | 'yesil' | 'altin' | 'cim' | 'toprak' | 'su' | 'ev';
export type Kovalar = Record<Kova, Buf>;
export type Yer = { p: P3; s: P3; r: P3 };
export const kovalar = (): Kovalar => Object.fromEntries((['tugla', 'bazalt', 'doseme', 'acik', 'siva', 'dam', 'tas', 'ahsap', 'hali', 'haliK', 'demir', 'isik', 'yesil', 'altin', 'cim', 'toprak', 'su', 'ev'] as Kova[]).map((k) => [k, new Buf(k === 'ev')])) as Kovalar;
/** İki nokta arasında ince çubuk */
export function cubuk(b: Buf, a: P3, c: P3, r: number) {
  const d: P3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], L = hypot(...d); if (L < 1e-3) return; const w: P3 = [d[0] / L, d[1] / L, d[2] / L], e: P3 = abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u: P3 = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]]; const l = hypot(...u); u = [u[0] / l, u[1] / l, u[2] / l]; const v: P3 = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const P = (o: P3, i: number, j: number): P3 => [o[0] + (u[0] * i + v[0] * j) * r, o[1] + (u[1] * i + v[1] * j) * r, o[2] + (u[2] * i + v[2] * j) * r];
  for (const [i, j, k, m] of [[1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1], [1, -1, 1, 1]]) b.quad(P(a, i, j), P(a, k, m), P(c, k, m), P(c, i, j), [u[0] * (i + k) + v[0] * (j + m), u[1] * (i + k) + v[1] * (j + m), u[2] * (i + k) + v[2] * (j + m)], [0, 0, 0.1, 0, 0.1, L, 0, L]);
}
const kutu = (b: Buf, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, alt = false) => b.box((x0 + x1) / 2, (z0 + z1) / 2, y0, y1 - y0, (x1 - x0) / 2, (z1 - z0) / 2, 1, 0, 3, alt);
/** x = at ya da z = at düzleminde yüz; n: baktığı yön */
const duz = (ax: 'x' | 'z', at: number, n: number): Frame => (ax === 'x' ? { o: [at, 0], u: [0, 1], n: [n, 0] } : { o: [0, at], u: [1, 0], n: [0, n] });
/** Bir düzlemdeki geçitlerin delikleri */
const delik = (ax: 'x' | 'z', at: number, s0: number, s1: number): Hole[] => GECIT.filter((q) => q.ax === ax && (abs(q.a - at) < 0.01 || abs(q.b - at) < 0.01) && q.c > s0 && q.c < s1).map((q) => ({ c: q.c, w: q.w, y0: q.y0 ?? 0, h: q.h, kind: q.kind }));
/** Üst üste delikleri de alan yüz: gerektiğinde yatay kuşaklara böler; kuşak başına kova seçilebilir */
export function yuzey(f: Frame, s0: number, s1: number, y0: number, y1: number, H: Hole[], sec: (y: number) => Buf, cut: number[] = []) {
  const K = [y0, y1, ...cut.filter((c) => c > y0 && c < y1)]; for (const a of H) for (const c of H) if (abs(a.c - c.c) < (a.w + c.w) / 2 && a.y0! + a.h < c.y0!) K.push((a.y0! + a.h + c.y0!) / 2);
  K.sort((a, b) => a - b); for (let i = 1; i < K.length; i++) { const ya = K[i - 1], yb = K[i]; if (yb - ya < 0.01) continue; face(sec((ya + yb) / 2), f, s0, s1, ya, yb, H.filter((h) => h.y0! < yb - 0.01 && h.y0! + h.h > ya + 0.01).map((h) => ({ ...h, y0: max(ya, h.y0!), h: h.y0! + h.h - max(ya, h.y0!) })), 0, undefined, 3); }
}
/** Geçidin söveleri, kemer içi, kapı kanadı ve pencere demiri */
function gecit(b: Kovalar, q: Gecit) {
  const y0 = q.y0 ?? 0, N = q.kind === 'düz' ? 1 : 14, dis = q.ax === 'x' ? abs(q.a) > 14 || abs(q.b) > 14 : q.b > 18, orta = q.ax === 'z' && q.w > 5, B = orta || (q.ax === 'x' && abs(q.a) < 3) ? b.siva : q.kind === 'düz' && q.w > 1.2 ? b.tas : b.tugla;
  const P = (s: number, y: number, d: number): P3 => (q.ax === 'x' ? [d, y, q.c + s] : [q.c + s, y, d]), n = (s: number, y: number): P3 => (q.ax === 'x' ? [0, y, s] : [s, y, 0]), uz = q.b - q.a, Y = (i: number) => y0 + q.h + archDrop(q.kind, q.w, archU(q.kind, (i / N) * 2 - 1)), S = (i: number) => (archU(q.kind, (i / N) * 2 - 1) * q.w) / 2, w = q.w / 2;
  for (const s of [-1, 1]) b.tugla === B || B === b.siva ? yan(b, P, n, s, w, y0, Y(0), q, B) : B.quad(P(s * w, y0, q.a), P(s * w, y0, q.b), P(s * w, Y(0), q.b), P(s * w, Y(0), q.a), n(-s, 0), [0, y0 / 3, uz / 3, y0 / 3, uz / 3, Y(0) / 3, 0, Y(0) / 3]);
  for (let i = 0; i < N; i++) B.quad(P(S(i), Y(i), q.a), P(S(i + 1), Y(i + 1), q.a), P(S(i + 1), Y(i + 1), q.b), P(S(i), Y(i), q.b), n((Y(i + 1) - Y(i)) || 0, -(S(i + 1) - S(i))), [i * 0.1, 0, i * 0.1 + 0.1, 0, i * 0.1 + 0.1, uz / 3, i * 0.1, uz / 3]);
  if (y0 > 0.1) b.tas.quad(P(-w, y0, q.a), P(w, y0, q.a), P(w, y0, q.b), P(-w, y0, q.b), [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
  const lev = (B2: Buf, d: number, dis2 = 0) => { for (let i = 0; i < N; i++) for (const e of [-1, 1]) (dis2 && e === dis2 ? b.demir : B2).quad(P(S(i), y0, d), P(S(i + 1), y0, d), P(S(i + 1), Y(i + 1), d), P(S(i), Y(i), d), q.ax === 'x' ? [e, 0, 0] : [0, 0, e], [S(i), y0, S(i + 1), y0, S(i + 1), Y(i + 1), S(i), Y(i)]); };
  const kutuP = (B2: Buf, s0: number, s1: number, a: number, c: number, d0: number, d1: number) => (q.ax === 'x' ? kutu(B2, d0, d1, a, c, q.c + s0, q.c + s1, true) : kutu(B2, q.c + s0, q.c + s1, a, c, d0, d1, true));
  if (q.tip === 'kapı') { const bati = q.a < 0, d = bati ? q.b - 0.3 : q.a + 0.3; lev(b.ahsap, d); for (const e of [-1, 1]) { const dd = d + e * 0.03; kutuP(b.ahsap, -0.02, 0.02, y0, y0 + q.h * 0.94, dd - 0.02, dd + 0.02); for (const y of [0.25, 0.95, 1.55]) for (const s of [-1, 1]) kutuP(b.ahsap, s * w * 0.5 - w * 0.3, s * w * 0.5 + w * 0.3, y, y + 0.32, dd - 0.015, dd + 0.015); } }
  if (q.tip === 'kanat') { const cift = q.w > 1.2, L = cift ? w - 0.05 : q.w - 0.1, ic = q.ax === 'z' ? q.b : q.a, e = q.ax === 'z' ? 1 : -1; for (const s of cift ? [-1, 1] : [1]) { const d0 = min(ic - e * 0.3, ic + e * L * 0.55), d1 = max(ic - e * 0.3, ic + e * L * 0.55); kutuP(b.ahsap, s * (w - 0.03) - 0.025, s * (w - 0.03) + 0.025, 0.03, q.h - 0.06, d0, d1); for (const y of [0.25, 0.95, 1.6]) kutuP(b.ahsap, s * (w - 0.065) - 0.015, s * (w - 0.065) + 0.015, y, y + 0.4, d0 + 0.08, d1 - 0.08); } }
  if (q.tip === 'pencere') { const d = (q.a + q.b) / 2; if (dis || q.b - q.a > 1) lev(b.isik, dis && q.a > 10 ? q.b - 0.25 : dis && q.a < 0 && q.ax === 'x' ? q.a + 0.25 : d + 0.2, dis ? (q.ax === 'z' || q.a > 0 ? 1 : -1) : 0); const n1 = max(2, round(q.w / 0.18)), n2 = max(2, round(q.h / 0.24)), t = Y(0) + 0.02; for (let i = 1; i < n1; i++) cubuk(b.demir, P(-w + (q.w * i) / n1, y0, d), P(-w + (q.w * i) / n1, y0 + q.h + archDrop(q.kind, q.w, (i / n1) * 2 - 1), d), 0.011); for (let i = 1; i < n2; i++) { const y = y0 + (q.h * i) / n2; if (y < t) cubuk(b.demir, P(-w, y, d), P(w, y, d), 0.011); } }
}
function yan(b: Kovalar, P: (s: number, y: number, d: number) => P3, n: (s: number, y: number) => P3, s: number, w: number, y0: number, y1: number, q: Gecit, B: Buf) { const uz = q.b - q.a, dip = q.w > 2.4 ? min(0.55, y1) : y0; for (const [a, c, K] of [[y0, max(y0, dip), b.bazalt], [max(y0, dip), y1, B]] as [number, number, Buf][]) if (c - a > 0.01) K.quad(P(s * w, a, q.a), P(s * w, a, q.b), P(s * w, c, q.b), P(s * w, c, q.a), n(-s, 0), [0, a / 3, uz / 3, a / 3, uz / 3, c / 3, 0, c / 3]); }

/** Baklavalı geçiş ve kubbe; duvar kısmı çizilmez (kemerler boş kalır) */
function kubbe(b: Buf, cit: Buf, o: Oda, kat = 5) {
  const cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2, A = (o.x1 - o.x0) / 2, C = (o.z1 - o.z0) / 2, us = o.us!, h = o.h, t = o.t!, SEG = 72, N = 12;
  const R = (y: number) => sqrt(max(1, 2 - ((y - us) / (h - us)) ** 2)), kare = (a: number) => 1 / max(abs(cos(a)), abs(sin(a)));
  const V = (a: number, y: number, e = 0): [P3, boolean] => { const k = kare(a), r = R(y), d = min(k, r); return [[cx + cos(a) * d * A - cos(a) * e, y, cz + sin(a) * d * C - sin(a) * e], r >= k - 1e-6]; };
  for (let i = 0; i < SEG; i++) for (let j = 0; j < N; j++) { const a0 = (i / SEG) * 2 * PI, a1 = ((i + 1) / SEG) * 2 * PI, y0 = us + ((h - us) * j) / N, y1 = us + ((h - us) * (j + 1)) / N, q = [V(a0, y0), V(a1, y0), V(a1, y1), V(a0, y1)]; if (q.every((v) => v[1])) continue; b.quad(q[0][0], q[1][0], q[2][0], q[3][0], [-cos(a0), -0.5, -sin(a0)], [a0 * 2, y0, a1 * 2, y0, a1 * 2, y1, a0 * 2, y1]); }
  const D = (a: number, g: number, e = 0): P3 => [cx + cos(a) * (A * cos(g) - e), h + (t - h) * sin(g) - e * 0.4, cz + sin(a) * (C * cos(g) - e)];
  for (let i = 0; i < SEG; i++) for (let j = 0; j < 9; j++) { const a0 = (i / SEG) * 2 * PI, a1 = ((i + 1) / SEG) * 2 * PI, g0 = (j / 9) * PI * 0.5, g1 = ((j + 1) / 9) * PI * 0.5, m = (a0 + a1) / 2; b.quad(D(a0, g0), D(a1, g0), D(a1, g1), D(a0, g1), [-cos(m), -1, -sin(m)], [a0 * 2, g0, a1 * 2, g0, a1 * 2, g1, a0 * 2, g1], [a0, a1, a1, a0].map((q, k): P3 => { const g = k < 2 ? g0 : g1; return [-cos(q) * cos(g), -sin(g) - 0.2, -sin(q) * cos(g)]; })); }
  // alçı çıtalar: köşeden yelpaze gibi açılan baklavalar
  for (let k = 0; k < 4; k++) { const o0 = PI / 4 + (k * PI) / 2, dug = (j: number, i: number): P3 => { const f = j / kat, y = us + 0.02 + (h - us - 0.02) * f ** 0.8, a = o0 + ((j ? i / j : 0.5) - 0.5) * (PI / 2) * min(1, f * 1.02) * 0.98; return V(a, y, 0.012)[0]; };
    for (let j = 0; j < kat; j++) for (let i = 0; i <= j; i++) for (const e of [0, 1]) for (let s = 0; s < 3; s++) { const p = dug(j, i), q = dug(j + 1, i + e), L = (f: number): P3 => { const y = p[1] + (q[1] - p[1]) * f, X = p[0] + (q[0] - p[0]) * f - cx, Z = p[2] + (q[2] - p[2]) * f - cz; return V(Math.atan2(Z / C, X / A), y, 0.012)[0]; }; cubuk(cit, L(s / 3), L((s + 1) / 3), 0.02); } 
    for (let i = 0; i < kat; i++) { const a0 = o0 + (i / kat - 0.5) * (PI / 2), a1 = o0 + ((i + 1) / kat - 0.5) * (PI / 2), m = (a0 + a1) / 2; for (const a of [a0, a1]) for (let s = 0; s < 3; s++) cubuk(cit, D(a + ((m - a) * s) / 3, (s / 3) * 0.55, 0.012), D(a + ((m - a) * (s + 1)) / 3, ((s + 1) / 3) * 0.55, 0.012), 0.02); } }
  for (let i = 0; i < 40; i++) for (const g of [0, 1.2]) cubuk(cit, D((i / 40) * 2 * PI, g, 0.01), D(((i + 1) / 40) * 2 * PI, g, 0.01), g ? 0.016 : 0.028);
}
function oda(b: Kovalar, o: Oda) {
  const w = o.tavan === 'X' ? o.z1 - o.z0 : o.x1 - o.x0, us = o.tavan === 'K' ? o.h : o.h - 0.38 * w, y0 = o.id === 'giris' ? SOKAK - 0.1 : 0, mescit = o.id.startsWith('mescit'), B = o.sivali || o.id === 'revak' ? b.siva : b.tugla, sec = (y: number) => (mescit && y < 1 ? b.siva : !mescit && !o.sivali && y < 0.55 ? b.bazalt : B), cut = mescit ? [1] : [0.55];
  for (const [ax, at, n, s0, s1] of [['x', o.x0, 1, o.z0, o.z1], ['x', o.x1, -1, o.z0, o.z1], ['z', o.z0, 1, o.x0, o.x1], ['z', o.z1, -1, o.x0, o.x1]] as ['x' | 'z', number, number, number, number][]) { const uc = o.tavan === 'K' || (o.tavan === 'X') === (ax === 'x'), H = delik(ax, at, s0, s1); if (o.id === 'mescit' && at === 17.5) { H.push({ c: TKAPI.x, w: TKAPI.w, y0: 0, h: TKAPI.h, kind: 'düz' }, { c: -0.25, w: 1.02, y0: 0, h: 2.25, kind: 'tudor' }); } yuzey(duz(ax, at, n), s0, s1, y0, uc ? o.h : us, H, sec, cut); }
  if (o.tavan === 'K') { kubbe(B, b.siva, o, o.id === 'on' ? 3 : 5); return; }
  const N = 14, m = o.tavan === 'X' ? (o.z0 + o.z1) / 2 : (o.x0 + o.x1) / 2, [d0, d1] = o.tavan === 'X' ? [o.x0, o.x1] : [o.z0, o.z1], P = (s: number, y: number, d: number): P3 => (o.tavan === 'X' ? [d, y, m + s] : [m + s, y, d]);
  for (let i = 0; i < N; i++) { const u0 = archU('tudor', (i / N) * 2 - 1), u1 = archU('tudor', ((i + 1) / N) * 2 - 1), ya = o.h + archDrop('tudor', w, u0), yb = o.h + archDrop('tudor', w, u1), sa = (u0 * w) / 2, sb = (u1 * w) / 2; B.quad(P(sa, ya, d0), P(sb, yb, d0), P(sb, yb, d1), P(sa, ya, d1), o.tavan === 'X' ? [0, -(sb - sa), yb - ya] : [yb - ya, -(sb - sa), 0], [i * 0.1, 0, i * 0.1 + 0.1, 0, i * 0.1 + 0.1, (d1 - d0) / 3, i * 0.1, (d1 - d0) / 3]); }
}

/* ===================== kütle ===================== */
/** Bloklar: x0, x1, z0, z1, üst kot */
export const BLOK: [number, number, number, number, number][] = [[-14.34, 14.34, 8.77, 18.68, 5.6], [-3.3, 3.2, 8.77, 12.1, 6.5], [-14.34, -7.83, -10.3, 8.77, 4.7], [-14.34, -7.83, -2.95, 1.45, 5.6], [-14.34, -7.83, -18.68, -10.3, 5.3], [7.74, 14.34, 1.45, 8.77, 4.7], [7.74, 14.6, -2.95, 1.5, 6.4], [7.74, 14.34, -4.3, -2.95, 3.2]];
function bloklar(b: Kovalar) {
  BLOK.forEach(([x0, x1, z0, z1, h], i) => {
    const alt = i === 1 ? 5.3 : i === 3 ? 4.4 : i === 6 ? 3 : 0; b.dam.flat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], h - 0.32, 3);
    for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]] as [V2, V2][]) { const ux = sign(q[0] - p[0]), uz = sign(q[1] - p[1]), L = hypot(q[0] - p[0], q[1] - p[1]) / 2, nx = uz, nz = -ux, cx = (p[0] + q[0]) / 2 - nx * 0.2, cz = (p[1] + q[1]) / 2 - nz * 0.2; b.tas.box(cx, cz, h, 0.09, L + 0.05, 0.27, ux, uz, 3, true); face(b.tugla, { o: [p[0] - nx * 0.4, p[1] - nz * 0.4], u: [ux, uz], n: [-nx, -nz] }, 0, 2 * L, h - 0.35, h, [], 0, undefined, 3); if (alt) face(b.tugla, { o: p, u: [ux, uz], n: [nx, nz] }, 0, 2 * L, alt, h, [], 0, undefined, 3); }
  });
  const W = -14.34, ust = (z: number) => (z < -10.3 ? 5.3 : z < 8.77 ? 4.7 : 5.6), dus = (y: number, lim: number) => (y < lim ? b.bazalt : b.tugla);
  for (const [z0, z1] of [[-18.68, -10.3], [-10.3, 8.77], [8.77, 18.68]]) yuzey(duz('x', W, -1), z0, z1, -4, ust((z0 + z1) / 2), delik('x', W, z0, z1), (y) => dus(y, 1.35), [1.35]);
  yuzey(duz('z', 18.68, 1), -14.34, 14.34, -3.5, 5.6, delik('z', 18.68, -14.34, 14.34), (y) => dus(y, 0.2), [0.2]); yuzey(duz('z', -18.68, -1), -14.34, -7.83, -3.5, 5.3, [], (y) => dus(y, 1.35), [1.35]);
  yuzey(duz('x', 14.34, 1), 8.77, 18.68, -3, 5.6, delik('x', 14.34, 8.77, 18.68), (y) => dus(y, 0.1), [0.1]); yuzey(duz('x', 14.34, 1), 1.45, 8.77, -3, 4.7, [], (y) => dus(y, 0.1), [0.1]); yuzey(duz('x', 14.6, 1), -2.95, 1.5, -3, 6.4, delik('x', 14.6, -2.95, 1.5), (y) => dus(y, -0.3), [-0.3]);
  for (const [z, n] of [[-2.95, -1], [1.5, 1]]) face(b.tugla, duz('z', z, n), 14.3, 14.6, -3, 6.4, [], 0, undefined, 3); yuzey(duz('x', 14.34, 1), -4.3, -2.95, -3, 3.2, [], (y) => dus(y, 0.1), [0.1]); face(b.tugla, duz('z', -4.3, -1), 7.74, 14.34, -2, 3.2, [], 0, undefined, 3);
  // doğu cephesindeki yüksek boş panoda küçük açıklık
  kutu(b.demir, 14.3, 14.36, 2.6, 3.3, 4.4, 4.85); kutu(b.tas, 14.3, 14.4, 2.46, 2.6, 4.25, 5);
  // avlu yüzleri
  const S: Frame = duz('z', 8.77, -1), sB = (y: number) => dus(y, 0.55); yuzey(S, -7.83, 7.74, 0, 5.6, delik('z', 8.77, -7.83, 7.74), sB, [0.55]); yuzey(duz('x', -7.83, 1), -10.3, 8.77, 0, 4.7, delik('x', -7.83, -10.3, 8.77), sB, [0.55]); yuzey(duz('x', -7.83, 1), -18.68, -10.3, -0.3, 5.3, delik('x', -7.83, -18.68, -10.3), sB, [0.55]); face(b.tugla, duz('z', -10.3, 1), -14.34, -7.83, 4, 5.3, [], 0, undefined, 3);
  yuzey(duz('x', 7.74, -1), 1.45, 8.77, 0, 4.7, delik('x', 7.74, 1.45, 8.77), sB, [0.55]); yuzey(duz('x', 7.74, -1), -2.95, 1.5, 0, 6.4, delik('x', 7.74, -2.95, 1.5), sB, [0.55]); yuzey(duz('x', 7.74, -1), -4.3, -2.95, -0.2, 3.2, [], sB, [0.55]);
  // çerçeveler: ayaklar, üst kuşak, diş sırası
  const sus = (ax: 'x' | 'z', at: number, n: number, s0: number, s1: number, h: number, K: number[]) => { const kt = (B: Buf, a: number, c: number, ya: number, yb: number, e: number) => (ax === 'x' ? kutu(B, min(at, at + n * e), max(at, at + n * e), ya, yb, a, c, true) : kutu(B, a, c, ya, yb, min(at, at + n * e), max(at, at + n * e), true)); for (const k of K) { kt(b.bazalt, k - 0.17, k + 0.17, 0, 0.55, 0.13); kt(b.tugla, k - 0.15, k + 0.15, 0.55, h - 0.62, 0.1); } kt(b.tugla, s0, s1, h - 0.62, h - 0.46, 0.1); for (let s = s0 + 0.08; s < s1 - 0.05; s += 0.2) kt(b.tugla, s - 0.05, s + 0.05, h - 0.46, h - 0.32, 0.12); kt(b.tugla, s0, s1, h - 0.32, h - 0.2, 0.14); };
  sus('z', 8.77, -1, -7.83, -3.3, 5.6, [-7.6, -3.55]); sus('z', 8.77, -1, 3.2, 7.74, 5.6, [3.45, 7.45]); sus('z', 8.77, -1, -3.3, 3.2, 6.5, [-3.0, 2.9]); sus('x', -7.83, 1, 1.45, 8.77, 4.7, [1.65, 4.98, 8.3]); sus('x', -7.83, 1, -10.3, -2.95, 4.7, [-10.12, -6.72, -3.15]); sus('x', -7.83, 1, -2.95, 1.45, 5.6, [-2.72, 1.24]); sus('x', 7.74, -1, 1.45, 8.77, 4.7, [1.75, 5.18, 8.5]); sus('x', 7.74, -1, -2.95, 1.5, 6.4, [-2.7, 1.28]);
  // sokak kapısının çerçevesi
  for (const z of [-2.75, 1.32]) kutu(b.tas, 14.6, 14.72, -3, 5.4, z - 0.14, z + 0.14); kutu(b.tas, 14.6, 14.72, 5.4, 5.62, -2.9, 1.46, true);
  // burçlar
  for (const z of KULELER) { const h = ust(z) + 0.1; b.bazalt.lathe(W, z, [[2.18, -4], [2.02, -1.6], [1.96, 1.35]], 32, 3); b.tugla.lathe(W, z, [[1.96, 1.35], [1.94, h]], 32, 3); b.tas.lathe(W, z, [[1.94, h], [2.04, h], [2.04, h + 0.1], [1.7, h + 0.1], [1.7, h - 0.2]], 32, 3); b.dam.lathe(W, z, [[1.72, h - 0.2], [0, h - 0.18]], 24, 3); for (const y of [0.4, 3.2]) kutu(b.demir, W - 1.99, W - 1.9, y, y + 0.55, z - 0.07, z + 0.07); }
  // kuzey ucundaki iki küçük demirli pencere ve aralarındaki moloz pano
  for (const z of [-15.9, -14.5]) { kutu(b.demir, W - 0.03, W + 0.05, 1.9, 2.75, z - 0.24, z + 0.24); kutu(b.tas, W - 0.06, W, 1.8, 1.9, z - 0.34, z + 0.34); } kutu(b.bazalt, W - 0.04, W, 1.8, 2.8, -15.55, -14.85);
}

/* ===================== türbe ===================== */
const T8 = tan(PI / 8), yuz = (a: number, k: number, ice = true): Frame => { const t = (k * PI) / 4, c = cos(t), s = sin(t); return { o: [TURBE.x + c * a, TURBE.z + s * a], u: [-s, c], n: ice ? [-c, -s] : [c, s] }; };
const okt = (a: number, d = 0): V2[] => Array.from({ length: 8 }, (_, k) => { const t = ((k + 0.5) * PI) / 4 + d, r = a / cos(PI / 8); return [TURBE.x + cos(t) * r, TURBE.z + sin(t) * r]; });
function turbe(b: Kovalar) {
  const { x, z, a, y, alt, ust, h, t } = TURBE, w = a * T8, top = 5.55, son = TURBE_DIS.length - 1;
  for (let i = 0; i < son; i++) { const p = TURBE_DIS[i], q = TURBE_DIS[i + 1], L = hypot(q[0] - p[0], q[1] - p[1]), u: V2 = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n: V2 = [-u[1], u[0]], f: Frame = { o: p, u, n }, kapi = i === son - 1, H: Hole[] = [1, 3].includes(i) ? [{ c: L / 2, w: 0.8, y0: 1.6, h: 1.4, kind: 'yuvarlak' }] : kapi ? [{ c: L - (INIS.z - DIS.z1), w: 0.8, y0: alt, h: 1.75, kind: 'düz' }] : [];
    if (kapi) H[0].c = 22.8 - INIS.z; yuzey(f, 0, L, -4, top, H, (Y) => (Y < 0.2 ? b.bazalt : b.tugla), [0.2]); b.tas.box((p[0] + q[0]) / 2 - n[0] * 0.18, (p[1] + q[1]) / 2 - n[1] * 0.18, top, 0.1, L / 2 + 0.08, 0.26, u[0], u[1], 3, true); }
  b.dam.flat(TURBE_DIS, top - 0.02, 3);
  // üst oda
  for (let k = 0; k < 8; k++) { const f = yuz(a, k), H: Hole[] = k === 7 ? [{ c: -0.148, w: 1.2, y0: y, h: TKAPI.h, kind: 'düz' }] : k === 1 || k === 3 ? [{ c: 0, w: 0.9, y0: y + 0.95, h: 1.5, kind: 'yuvarlak' }] : [{ c: 0, w: 1.35, y0: y + 0.12, h: 2.2, kind: 'tudor' }], nis = k !== 7; yuzey(f, -w, w, y, h, H, () => b.tugla);
    if (nis) { const q = H[0], D = k === 1 || k === 3 ? 0.7 : 0.32; face(k === 1 || k === 3 ? b.isik : b.tugla, { ...f, o: [f.o[0] - f.n[0] * D, f.o[1] - f.n[1] * D] }, -q.w / 2, q.w / 2, q.y0!, q.y0! + q.h, [], 0, undefined, 3); sove(b.tugla, f, q, D); if (D > 0.5) for (let i = 1; i < 5; i++) { const s = -0.45 + i * 0.18, P = (yy: number): P3 => [f.o[0] + f.u[0] * s - f.n[0] * 0.3, yy, f.o[1] + f.u[1] * s - f.n[1] * 0.3]; cubuk(b.demir, P(q.y0!), P(q.y0! + 1.4), 0.011); } }
  }
  const N = 10, ring = (g: number, e = 0) => (p: number): P3 => { const m = min(1, g / 0.3), sek = 1 / cos(((p + PI / 8) % (PI / 4)) - PI / 8), r = (a - e) * cos(g) * (sek * (1 - m) + m); return [x + cos(p) * r, h + (t - h) * sin(g) - e * 0.3, z + sin(p) * r]; };
  for (let i = 0; i < 64; i++) for (let j = 0; j < N; j++) { const p0 = (i / 64) * 2 * PI + PI / 8, p1 = ((i + 1) / 64) * 2 * PI + PI / 8, A = ring((j / N) * PI * 0.5), B = ring(((j + 1) / N) * PI * 0.5), m = (p0 + p1) / 2; b.tugla.quad(A(p0), A(p1), B(p1), B(p0), [-cos(m), -1, -sin(m)], [0, 0, 1, 0, 1, 1, 0, 1]); }
  for (let k = 0; k < 16; k++) for (let j = 0; j < 5; j++) for (const e of [-1, 1]) for (let s = 0; s < 2; s++) { const q = (f: number) => ring(((j + f) / 5) * 1.25, 0.012)(((k + (j % 2) * 0.5 + e * 0.5 * f) * PI) / 8 + PI / 8); cubuk(b.siva, q(s / 2), q((s + 1) / 2), 0.018); }
  b.doseme.flat(okt(a), y, 2); for (const [r, B, e] of [[1.35, b.tas, 0.012], [1.2, b.doseme, 0.02], [0.42, b.tas, 0.03], [0.34, b.demir, 0.036]] as [number, Buf, number][]) B.flat(okt(r), y + e, 2);
  // mescitten geçiş: iki basamak
  const kx0 = TKAPI.x - TKAPI.w / 2, kx1 = TKAPI.x + TKAPI.w / 2, zs = (X: number) => TURBE.z - (a / Math.SQRT1_2 - (X - x)), tav = y + TKAPI.h; for (const [X, n] of [[kx0, 1], [kx1, -1]]) face(b.tugla, duz('x', X, n), 17.5, zs(X) + 0.02, 0, tav, [], 0, undefined, 3); b.tugla.flat([[kx0, 17.5], [kx1, 17.5], [kx1, zs(kx1)], [kx0, zs(kx0)]], tav, 3, true); face(b.tugla, duz('z', 17.5, 1), kx0, kx1, TKAPI.h, tav, [], 0, undefined, 3); kutu(b.bazalt, kx0, kx1, 0, y / 2, 17.5, 17.95); kutu(b.bazalt, kx0, kx1, 0, y, 17.95, 19); b.bazalt.flat([[kx0, 18.9], [kx1, 18.9], [kx1, zs(kx1)], [kx0, zs(kx0)]], y, 3);
  // mezar odası: bazalt duvar, basık tuğla tonoz
  for (let k = 0; k < 8; k++) yuzey(yuz(a, k), -w, w, alt, ust - 0.75, k === 0 ? [{ c: 0, w: 0.8, y0: alt, h: 1.5, kind: 'düz' }] : [], () => b.bazalt); const am = (g: number, e = 0) => (p: number): P3 => { const m = min(1, g / 0.5), sek = 1 / cos(((p + PI / 8) % (PI / 4)) - PI / 8), r = (a - e) * cos(g) * (sek * (1 - m) + m); return [x + cos(p) * r, ust - 0.75 + 0.7 * sin(g) - e * 0.6, z + sin(p) * r]; };
  for (let i = 0; i < 48; i++) for (let j = 0; j < 7; j++) { const p0 = (i / 48) * 2 * PI + PI / 8, p1 = ((i + 1) / 48) * 2 * PI + PI / 8, A = am((j / 7) * PI * 0.5), B = am(((j + 1) / 7) * PI * 0.5), m = (p0 + p1) / 2; b.tugla.quad(A(p0), A(p1), B(p1), B(p0), [-cos(m) * 0.5, -1, -sin(m) * 0.5], [0, 0, 1, 0, 1, 1, 0, 1]); }
  for (let k = 0; k < 8; k++) for (let j = 0; j < 4; j++) for (const e of [-1, 1]) { const q = (f: number) => am(((j + f) / 4) * 1.35, 0.012)(((k + (j % 2) * 0.5 + e * 0.5 * f) * PI) / 4 + PI / 8); cubuk(b.siva, q(0), q(0.5), 0.02); cubuk(b.siva, q(0.5), q(1), 0.02); }
  b.haliK.flat(okt(a), alt, 1.6);
  const dx = x + a; for (const s of [-1, 1]) face(b.bazalt, duz('z', INIS.z + s * 0.4, -s), dx, INIS.x0, alt, alt + 1.75, [], 0, undefined, 3); b.bazalt.quad([dx, alt + 1.5, INIS.z - 0.4], [INIS.x0, alt + 1.75, INIS.z - 0.4], [INIS.x0, alt + 1.75, INIS.z + 0.4], [dx, alt + 1.5, INIS.z + 0.4], [0, -1, 0], [0, 0, 1, 0, 1, 0.3, 0, 0.3]); kutu(b.doseme, dx - 0.02, INIS.x0 + 0.4, alt - 0.1, alt, INIS.z - 0.5, INIS.z + 0.5);
  // dış merdiven
  const yer = natural(INIS.x1, INIS.z) + 0.04, r = (yer - alt) / 6; for (let i = 0; i < 6; i++) { const X = INIS.x0 + 0.35 + i * 0.4; kutu(b.bazalt, X, X + 0.4, alt - 0.2, alt + (i + 1) * r, INIS.z - 0.5, INIS.z + 0.5); } for (const s of [-1, 1]) kutu(b.bazalt, INIS.x0, INIS.x1 + 0.25, alt - 0.2, yer + 0.35, INIS.z + s * 0.62 - 0.12, INIS.z + s * 0.62 + 0.12); for (const s of [-1, 1]) { const Z = INIS.z + s * 0.62; for (let i = 0; i <= 5; i++) cubuk(b.demir, [INIS.x0 + 0.1 + i * 0.48, yer + 0.35, Z], [INIS.x0 + 0.1 + i * 0.48, yer + 1, Z], 0.016); cubuk(b.demir, [INIS.x0, yer + 1, Z], [INIS.x1 + 0.2, yer + 1, Z], 0.022); }
  // mezar taşları: uzun, sivri sırtlı gövde ve dik şahideler
  for (const [zz, L, H] of [[20.25, 1.75, 0.42], [20.85, 1.8, 0.46], [21.45, 1.75, 0.44], [22.05, 1.7, 0.4]] as [number, number, number][]) mezar(b.tas, -0.25, zz, alt, L, 0.2, H); mezar(b.tas, 0.1, 22.95, alt, 1.5, 0.18, 0.36); mezar(b.tas, -0.1, 23.5, alt, 1.4, 0.17, 0.34);
  { const X = -1.75, Z = 21.5; b.yesil.box(X, Z, alt, 0.55, 0.36, 0.95, 1, 0, 1); for (const s of [-1, 1]) b.yesil.quad([X + s * 0.36, alt + 0.55, Z - 0.95], [X + s * 0.36, alt + 0.55, Z + 0.95], [X, alt + 0.95, Z + 0.95], [X, alt + 0.95, Z - 0.95], [s, 0.8, 0], [0, 0, 2, 0, 2, 0.5, 0, 0.5]); for (const s of [-1, 1]) b.yesil.v3([X - 0.36, alt + 0.55, Z + s * 0.95], [X + 0.36, alt + 0.55, Z + s * 0.95], [X, alt + 0.95, Z + s * 0.95], [0, 0, s], 1); b.tas.box(X, Z + 1.05, alt, 1.15, 0.2, 0.05); }
}
function sove(B: Buf, f: Frame, h: Hole, D: number) { const N = h.kind === 'düz' ? 1 : 12, P = (s: number, y: number, d: number): P3 => [f.o[0] + f.u[0] * s - f.n[0] * d, y, f.o[1] + f.u[1] * s - f.n[1] * d], S = (i: number) => (archU(h.kind, (i / N) * 2 - 1) * h.w) / 2, Y = (i: number) => h.y0! + h.h + archDrop(h.kind, h.w, archU(h.kind, (i / N) * 2 - 1)); for (let i = 0; i < N; i++) B.quad(P(S(i), Y(i), 0), P(S(i + 1), Y(i + 1), 0), P(S(i + 1), Y(i + 1), D), P(S(i), Y(i), D), [(Y(i + 1) - Y(i)) * f.u[0], -(S(i + 1) - S(i)), (Y(i + 1) - Y(i)) * f.u[1]], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); for (const s of [-1, 1]) B.quad(P((s * h.w) / 2, h.y0!, 0), P((s * h.w) / 2, h.y0!, D), P((s * h.w) / 2, Y(0), D), P((s * h.w) / 2, Y(0), 0), [-s * f.u[0], 0, -s * f.u[1]], [0, 0, 0.2, 0, 0.2, 0.5, 0, 0.5]); B.quad(P(-h.w / 2, h.y0!, 0), P(h.w / 2, h.y0!, 0), P(h.w / 2, h.y0!, D), P(-h.w / 2, h.y0!, D), [0, 1, 0], [0, 0, 0.4, 0, 0.4, 0.2, 0, 0.2]); }
function mezar(b: Buf, x: number, z: number, y: number, L: number, w: number, h: number, sah = 0.95) { const l = L / 2; b.box(x, z, y, 0.12, l + 0.06, w + 0.05, 1, 0, 1); b.box(x, z, y + 0.12, h * 0.45, l, w, 1, 0, 1); const a = y + 0.12 + h * 0.45, c = y + 0.12 + h; for (const s of [-1, 1]) { b.quad([x - l, a, z + s * w], [x + l, a, z + s * w], [x + l, c, z], [x - l, c, z], [0, w, s * (c - a)], [0, 0, L, 0, L, 0.2, 0, 0.2]); b.v3([x + s * l, a, z - w], [x + s * l, a, z + w], [x + s * l, c, z], [s, 0, 0], 1); if (sah) { b.box(x + s * (l + 0.14), z, y, sah * (s < 0 ? 1 : 0.8), 0.045, w * 0.95, 1, 0, 1); b.lathe(x + s * (l + 0.14), z, [[w * 0.62, y + sah * (s < 0 ? 1 : 0.8)], [0, y + sah * (s < 0 ? 1 : 0.8) + 0.16]], 4, 1); } } }

/* ===================== döşemeler ve donanım ===================== */
type D4 = [number, number, number, number];
/** Delikli dikdörtgen döşeme */
function dose(b: Buf, [x0, x1, z0, z1]: D4, y: number, H: D4[] = [], s = 3) { const X = [...new Set([x0, x1, ...H.flatMap((h) => [h[0], h[1]])])].filter((v) => v >= x0 && v <= x1).sort((a, c) => a - c), Z = [...new Set([z0, z1, ...H.flatMap((h) => [h[2], h[3]])])].filter((v) => v >= z0 && v <= z1).sort((a, c) => a - c); for (let i = 1; i < X.length; i++) for (let j = 1; j < Z.length; j++) { const cx = (X[i] + X[i - 1]) / 2, cz = (Z[j] + Z[j - 1]) / 2; if (!H.some((h) => cx > h[0] && cx < h[1] && cz > h[2] && cz < h[3])) b.flat([[X[i - 1], Z[j - 1]], [X[i], Z[j - 1]], [X[i], Z[j]], [X[i - 1], Z[j]]], y, s); } }
function icerisi(b: Kovalar) {
  const hv: D4 = [HAVUZ.x0, HAVUZ.x1, HAVUZ.z0, HAVUZ.z1], yt: D4 = [YATAK.x0, YATAK.x1, YATAK.z0, YATAK.z1], nm = NAMAZGAH; dose(b.doseme, [AVLU.x0 - 0.5, AVLU.x1 + 0.5, AVLU.z0, 8.77 + 0.7], 0.02, [hv, yt]); dose(b.doseme, [-14, 14, 9.4, 12.3], 0.02); dose(b.doseme, [-13.5, -8, -10.1, 9], 0.015); dose(b.doseme, [8, BASAMAK.x, -2.6, 9], 0.015); dose(b.doseme, [8.6, 13, 8.8, 17.7], 0.02); dose(b.doseme, [-11, -8, 8.6, 11.4], 0.02);
  dose(b.hali, [-7.41, 7.45, 12.36, 17.5], 0.03, [], 2.4); dose(b.haliK, [-13.63, -8.49, 11.98, 16.84], 0.03, [], 1.8); dose(b.tas, [-0.9, 0.8, 11.8, 12.4], 0.028);
  // giriş basamakları ve ahşap divanlar
  { const B = BASAMAK, d = -SOKAK / B.n; for (let i = 0; i < B.n; i++) kutu(b.bazalt, 8.3, B.x + i * B.d, i === B.n - 1 ? SOKAK - 0.2 : -(i + 1) * d, -i * d + 0.01, -2.5, 1.1); dose(b.doseme, [B.x, 14.7, -2.5, 1.1], SOKAK + 0.01); for (const [z, s] of [[-2.2, 1], [0.8, -1]]) { kutu(b.ahsap, 11.95, 13.75, SOKAK, SOKAK + 0.48, z - 0.3, z + 0.3); kutu(b.haliK, 11.95, 13.75, SOKAK + 0.48, SOKAK + 0.58, z - 0.28, z + 0.28); kutu(b.ahsap, 11.95, 13.75, SOKAK + 0.48, SOKAK + 1, z - s * 0.3 - 0.03, z - s * 0.3 + 0.03); } }
  // namazgâh: alçak set, açık ve koyu taş
  kutu(b.bazalt, nm.x0, nm.x1, 0, nm.h - 0.01, nm.z0, nm.z1); for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) { const u = (nm.x1 - nm.x0) / 11, v = (nm.z1 - nm.z0) / 11, x = nm.x0 + i * u, z = nm.z0 + j * v, kenar = i === 0 || j === 0 || i === 10 || j === 10; (kenar || (i + j) % 2 ? b.acik : b.doseme).flat([[x + 0.01, z + 0.01], [x + u - 0.01, z + 0.01], [x + u - 0.01, z + v - 0.01], [x + 0.01, z + v - 0.01]], nm.h, 3); }
  // havuz, bahçe yatağı, kuyu
  { const [x0, x1, z0, z1] = hv; for (const [f, a, c] of [[duz('x', x0, 1), z0, z1], [duz('x', x1, -1), z0, z1], [duz('z', z0, 1), x0, x1], [duz('z', z1, -1), x0, x1]] as [Frame, number, number][]) face(b.tas, f, a, c, -0.6, 0.06, [], 0, undefined, 3); b.su.flat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -0.18, 3); for (const [a, c, e, g] of [[x0 - 0.28, x1 + 0.28, z0 - 0.28, z0], [x0 - 0.28, x1 + 0.28, z1, z1 + 0.28], [x0 - 0.28, x0, z0, z1], [x1, x1 + 0.28, z0, z1]]) kutu(b.tas, a, c, 0, 0.07, e, g); }
  { const [x0, x1, z0, z1] = yt; b.toprak.flat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0.06, 3); for (const [a, c, e, g] of [[x0 - 0.14, x1 + 0.14, z0 - 0.14, z0], [x0 - 0.14, x1 + 0.14, z1, z1 + 0.14], [x0 - 0.14, x0, z0, z1], [x1, x1 + 0.14, z0, z1]]) kutu(b.bazalt, a, c, 0, 0.16, e, g); mezar(b.tas, -3.5, 1.9, 0.04, 1.8, 0.26, 0.55, 0); }
  b.bazalt.lathe(KUYU.x, KUYU.z, [[1.12, 0], [1.12, 0.12], [1.02, 0.12], [1, 0.92]], 28, 3); b.tas.lathe(KUYU.x, KUYU.z, [[1, 0.92], [1.08, 0.92], [1.08, 1.04], [0.42, 1.04], [0.42, 0.6]], 28, 3); b.demir.lathe(KUYU.x, KUYU.z, [[0.42, 0.62], [0, 0.62]], 20);
  // mihrap: taş çerçeve, iki sütunce, yarım kubbeli niş
  { const c = -0.25, Z = 17.5; for (const s of [-1, 1]) { kutu(b.tas, c + s * 1.2 - 0.21, c + s * 1.2 + 0.21, 0.03, 3.4, Z - 0.14, Z); kutu(b.siva, c + s * 0.88 - 0.12, c + s * 0.88 + 0.12, 0.03, 3, Z - 0.07, Z); b.tas.lathe(c + s * 0.62, Z - 0.1, [[0.12, 0.03], [0.12, 0.15], [0.075, 0.22], [0.075, 1.45], [0.12, 1.55], [0.13, 1.75]], 14, 1); } kutu(b.tas, c - 1.41, c + 1.41, 3.4, 3.78, Z - 0.18, Z, true); kutu(b.siva, c - 0.76, c + 0.76, 2.4, 3.4, Z - 0.05, Z); kutu(b.bazalt, c - 0.6, c + 0.6, 2.62, 2.95, Z - 0.07, Z - 0.04); for (let i = 0; i < 9; i++) kutu(b.tas, c - 0.5 + i * 0.12, c - 0.43 + i * 0.12, 2.68 + (i % 3) * 0.03, 2.88 - (i % 2) * 0.05, Z - 0.08, Z - 0.06); b.tas.lathe(c, Z, [[0.51, 0.03], [0.51, 1.75], [0.4, 2], [0.2, 2.2], [0, 2.26]], 16, 1, -PI / 2, PI / 2); tersCevir(b.tas, 16 * 4); }
  b.tas.flat([[-0.76, 17.45], [0.26, 17.45], [0.26, 18.05], [-0.76, 18.05]], 0.03, 1);
  // avizeler
  { for (const x of [-5.2, 0, 5.2]) { const y = 3.05; cubuk(b.altin, [x, y + 0.5, 14.93], [x, 5.35, 14.93], 0.01); b.altin.lathe(x, 14.93, [[0.02, y + 0.5], [0.09, y + 0.38], [0.04, y + 0.25], [0.12, y + 0.05], [0, y - 0.05]], 12); for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI, px = x + cos(a) * 0.48, pz = 14.93 + sin(a) * 0.48; cubuk(b.altin, [x, y + 0.08, 14.93], [px, y + 0.06, pz], 0.01); b.isik.lathe(px, pz, [[0.03, y + 0.08], [0.035, y + 0.15], [0, y + 0.24]], 6); } } }
  // Sorî odasının sandukası
  { const X = -12.65, Z = 14.45, L = 1; b.yesil.box(X, Z, 0.03, 0.8, 0.42, L, 1, 0, 1); for (const s of [-1, 1]) { b.yesil.quad([X + s * 0.42, 0.83, Z - L], [X + s * 0.42, 0.83, Z + L], [X, 1.25, Z + L], [X, 1.25, Z - L], [s, 0.9, 0], [0, 0, 2, 0, 2, 0.5, 0, 0.5]); b.yesil.v3([X - 0.42, 0.83, Z + s * L], [X + 0.42, 0.83, Z + s * L], [X, 1.25, Z + s * L], [0, 0, s], 1); } for (const y of [0.22, 0.72]) kutu(b.altin, X - 0.43, X + 0.43, y, y + 0.05, Z - L - 0.01, Z + L + 0.01); b.siva.lathe(X, Z + L - 0.12, [[0.13, 1.05], [0.17, 1.3], [0.14, 1.45], [0, 1.5]], 14); }
  // avlu banklar, saksılar, taş parçaları, tanıtım panosu
  for (const [x, z, d] of [[-6.95, 0.9, 1], [-6.95, -2.6, 1], [6.9, 5.1, 1], [-3.3, 8.2, 0], [3.2, 8.2, 0]]) { const u = d ? 0.2 : 0.65, v = d ? 0.65 : 0.2; kutu(b.ahsap, x - u, x + u, 0.4, 0.47, z - v, z + v, true); for (const s of [-1, 1]) kutu(b.demir, x + (d ? -0.18 : s * 0.55) - (d ? 0 : 0.03), x + (d ? 0.18 : s * 0.55) + (d ? 0 : 0.03), 0, 0.4, z + (d ? s * 0.55 : -0.18) - (d ? 0.03 : 0), z + (d ? s * 0.55 : 0.18) + (d ? 0.03 : 0)); }
  for (const [x, z] of SAKSI) b.bazalt.lathe(x, z, [[0.2, 0.02], [0.27, 0.42], [0.3, 0.42], [0.3, 0.48], [0.24, 0.48], [0.24, 0.4], [0, 0.4]], 14, 2);
  { const r = rng(12); for (let i = 0; i < 9; i++) { const x = 6.3 + r() * 0.9, z = -9.6 + i * 0.62, k = 0.16 + r() * 0.2; if (i % 3 === 0) b.tas.lathe(x, z, [[0.16, 0.02], [0.15, 0.4 + r() * 0.5], [0, 0.42 + r() * 0.5]], 12, 1); else b[i % 2 ? 'tas' : 'bazalt'].box(x, z, 0.02, k * 1.2, k, k * 0.7, cos(i), sin(i), 1); } }
  kutu(b.siva, 2.05, 2.75, 1.05, 2, 11.8, 11.86, true); for (let i = 0; i < 6; i++) kutu(b.demir, 2.15, 2.3 + ((i * 37) % 10) * 0.035, 1.2 + i * 0.11, 1.225 + i * 0.11, 11.79, 11.81);
}
/** Son eklenen dörtgenlerin yüzünü çevir (niş içi) */
function tersCevir(b: Buf, dortgen: number) { const v = min(dortgen * 6, b.p.length / 3), s = b.p.length / 3 - v; for (let t = s; t < s + v; t += 3) { for (const [A, k] of [[b.p, 3], [b.n, 3], [b.u, 2]] as [number[], number][]) for (let i = 0; i < k; i++) { const q = A[(t + 1) * k + i]; A[(t + 1) * k + i] = A[(t + 2) * k + i]; A[(t + 2) * k + i] = q; } } for (let i = s * 3; i < (s + v) * 3; i++) b.n[i] = -b.n[i]; }
export const SAKSI: V2[] = [[-7.35, 4.98], [-7.35, -6.72], [7.25, 5.75], [-2.4, 8.1], [2.3, 8.1], [7.2, 1.9]];
function kuzey(b: Kovalar) {
  const K = KUZEY; dose(b.cim, [K.x0, K.x1, K.z0, K.z1], -0.06); dose(b.cim, [7.74, 13.9, -10.3, -4.2], -0.05);
  for (const [x, z, u, v] of TEMEL) { kutu(b.bazalt, x - u, x + u, -0.2, 0.3, z - v, z + v); kutu(b.tugla, x - u + 0.02, x + u - 0.02, 0.3, 0.48, z - v + 0.02, z + v - 0.02); kutu(b.tas, x - u, x + u, 0.48, 0.54, z - v, z + v, true); } kutu(b.bazalt, 7.8, 8.5, -0.2, 0.35, -7.4, -4.4); kutu(b.tas, 7.8, 8.5, 0.35, 0.42, -7.4, -4.4, true);
  // çevre duvarı: bazalt taban, tuğla, açık harpuşta
  for (const [x0, x1, z0, z1] of [[-7.83, 14.34, -18.68, -18.15], [13.8, 14.34, -18.15, -4.3]]) { kutu(b.bazalt, x0, x1, -3, 0.15, z0, z1); kutu(b.tugla, x0, x1, 0.15, 1.75, z0, z1); kutu(b.tas, x0 - 0.05, x1 + 0.05, 1.75, 1.85, z0 - 0.05, z1 + 0.05, true); }
}
export function medrese(b: Kovalar) { bloklar(b); for (const o of ODALAR) oda(b, o); for (const q of GECIT) gecit(b, q); turbe(b); icerisi(b); kuzey(b); tezgah(b); }

/** Örgü yerlerinde ustanın tezgâhı: ahşap sehpa ve tuğla yığını */
export const TEZGAH: V2[] = [[-7.35, -9.5], [-6.95, 12.85], [12.4, 13.9]];
function tezgah(b: Kovalar) { for (const [x, z] of TEZGAH) { kutu(b.ahsap, x - 0.36, x + 0.36, 0.66, 0.7, z - 0.3, z + 0.3, true); for (const s of [-1, 1]) for (const t of [-1, 1]) kutu(b.ahsap, x + s * 0.32 - 0.03, x + s * 0.32 + 0.03, 0.02, 0.66, z + t * 0.26 - 0.03, z + t * 0.26 + 0.03); for (let j = 0; j < 4; j++) for (let i = 0; i < 3 - (j > 2 ? 1 : 0); i++) b.tugla.box(x - 0.2 + i * 0.17, z, 0.7 + j * 0.058, 0.052, 0.075, 0.13, cos(j * 0.12), sin(j * 0.12), 3); } }

/* ===================== çevre ===================== */
/** Şehir: OpenStreetMap ayak izleri; kat sayısı ve renkler temsilî. Yalnız uzaktan görünür */
export function sehir(b: Kovalar, low: boolean) {
  const r = rng(31); let sayi = 0;
  for (const [x, z, a, c, t] of EVLER) { const d = hypot(x, z), w = r(), k = r(), g = r(); if (low && d > 420 && w < 0.5) continue; const yakin = d < 260, buyuk = a * c > 60, kat = nuh(x, z) ? 2 : 1 + floor((buyuk ? 4.6 : 2.4) * k * (d < 70 ? 0.75 : 1)), h = kat * 3.1, ux = cos(t), uz = sin(t), y = min(natural(x + a, z), natural(x - a, z), natural(x, z)); sayi++;
    const v = 0.5 + g * 0.22; b.ev.tint = nuh(x, z) ? [0.52, 0.44, 0.33] : w < 0.4 ? [v, v * 0.96, v * 0.88] : w < 0.6 ? [v * 0.95, v * 0.78, v * 0.55] : w < 0.75 ? [v * 0.8, v * 0.42, v * 0.32] : [v * 0.7, v * 0.68, v * 0.65]; b.ev.box(x, z, y - 3, h + 3, a, c, ux, uz); b.ev.tint = [0.46, 0.44, 0.41]; b.ev.box(x, z, y + h, 0.25, a + 0.25, c + 0.25, ux, uz, 5, true); if (!yakin || (low && d > 130)) continue;
    b.ev.tint = [0.1, 0.115, 0.13]; for (let f = 0; f < h - 1; f += 3.1) for (const s of [-1, 1]) { for (let q = -a + 1.4; q < a - 0.9; q += 2.8) b.ev.box(x + ux * q - uz * (c + 0.02) * s, z + uz * q + ux * (c + 0.02) * s, y + f + 1, 1.25, 0.55, 0.04, ux, uz); for (let q = -c + 1.4; q < c - 0.9; q += 2.8) b.ev.box(x - uz * q + ux * (a + 0.02) * s, z + ux * q + uz * (a + 0.02) * s, y + f + 1, 1.25, 0.04, 0.55, ux, uz); }
    if (w < 0.6) { b.ev.tint = [0.75, 0.75, 0.75]; b.ev.box(x + ux * a * 0.5, z + uz * a * 0.5, y + h + 0.7, 1, 0.5, 0.5, ux, uz, 5, true); } }
  // Hz. Nuh Camii'nin iki ince minaresi ve kubbesi (temsilî ölçü)
  { const y = natural(14, 126); b.ev.tint = [0.55, 0.47, 0.36]; for (const x of [2.5, 27]) { const z = 127; b.ev.box(x, z, y, 7, 1.3, 1.3); b.ev.lathe(x, z, [[1.05, y + 7], [0.95, y + 21], [1.55, y + 22], [1.55, y + 23], [0.85, y + 23], [0.8, y + 28]], 14); b.ev.tint = [0.3, 0.31, 0.33]; b.ev.lathe(x, z, [[0.95, y + 28], [0, y + 33]], 14); b.ev.tint = [0.55, 0.47, 0.36]; } b.ev.lathe(14.6, 129.8, [[6.2, y + 6], [6.2, y + 7.6]], 20); b.ev.tint = [0.36, 0.38, 0.4]; b.ev.lathe(14.6, 129.8, [[6.3, y + 7.6], [5.6, y + 10], [3.6, y + 12.2], [0, y + 13.2]], 20); }
  return sayi;
}
const nuh = (x: number, z: number) => hypot(x - 14.6, z - 129.8) < 2 || hypot(x - 29.1, z - 116.2) < 2;
/** Doğudaki sokak kaldırımı: duvarla yol arası açık taş */
export const KALDIRIM: D4 = [14.34, 24, -26, 38];
export const yolda = (x: number, z: number, m: number) => YOLLAR.some(([w, L]) => hypot(L[0][0] - x, L[0][1] - z) < 400 && nearestOn(L, x, z) < w / 2 + m);
