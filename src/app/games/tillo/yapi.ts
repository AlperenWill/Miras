/**
 * Tillo — yapıların kütlesi: türbe (sekizgen, bağlantı, sofa, güney odası), ışık kulesi, iç donanım, çevre ve tepedeki kuru taş duvar.
 * Plan ve oranlar fotoğraflardan; ölçüler tahmindir (docs/TILLO.md).
 */
import { Buf, archFrame, face, type Frame, type Hole, type P3 } from '../shared/archgeo';
import { n2, rng, sm } from '../shared/grid';
import { AYNA, BAG, BAHCE, DN, DU, DUVAR, EVLER, HAZIRE, HOL, KAPI, KORKULUK, KULE, ODA, OKT, PENCERE, PENC_H, PENC_Y, RAY, SAND, YOL, YOLLAR, ZEMIN, dalga, dw, kayalik, natural, nearestOn, type V2 } from './site';
const { PI, abs, atan2, cos, floor, hypot, max, min, sin, tan } = Math;
export type Kova = 'tas' | 'silme' | 'kursun' | 'bazalt' | 'siva' | 'ahsap' | 'hali' | 'demir' | 'yesil' | 'kafes' | 'cam' | 'isik' | 'altin' | 'beyaz' | 'moloz' | 'ev' | 'cati';
export type Kovalar = Record<Kova, Buf>;
export type Yer = { p: P3; s: P3; r: P3 };
export const kovalar = (): Kovalar => ({ tas: new Buf(), silme: new Buf(), kursun: new Buf(), bazalt: new Buf(), siva: new Buf(), ahsap: new Buf(), hali: new Buf(), demir: new Buf(), yesil: new Buf(), kafes: new Buf(), cam: new Buf(), isik: new Buf(), altin: new Buf(), beyaz: new Buf(), moloz: new Buf(), ev: new Buf(true), cati: new Buf() });
/** İki nokta arasında ince çubuk */
export function cubuk(b: Buf, a: P3, c: P3, r: number) {
  const d: P3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], L = hypot(...d); if (L < 1e-3) return; const w: P3 = [d[0] / L, d[1] / L, d[2] / L], e: P3 = abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u: P3 = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]]; const l = hypot(...u); u = [u[0] / l, u[1] / l, u[2] / l]; const v: P3 = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const P = (o: P3, i: number, j: number): P3 => [o[0] + (u[0] * i + v[0] * j) * r, o[1] + (u[1] * i + v[1] * j) * r, o[2] + (u[2] * i + v[2] * j) * r];
  for (const [i, j, k, m] of [[1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1], [1, -1, 1, 1]]) b.quad(P(a, i, j), P(a, k, m), P(c, k, m), P(c, i, j), [u[0] * (i + k) + v[0] * (j + m), u[1] * (i + k) + v[1] * (j + m), u[2] * (i + k) + v[2] * (j + m)], [0, 0, 0.1, 0, 0.1, L, 0, L]);
}
const T8 = tan(PI / 8);
/** Sekizgenin k. yüzü (0 doğu, 2 güney): a uzaklığında, dışa ya da içe bakan */
const yuz = (x: number, z: number, a: number, k: number, ice = false): Frame => { const t = (k * PI) / 4, c = Math.round(cos(t) * 1e6) / 1e6, s = Math.round(sin(t) * 1e6) / 1e6; return { o: [x + c * a, z + s * a], u: [-s, c], n: ice ? [-c, -s] : [c, s] }; };
/** Düz yüzlü sekizgen gövde: [yarı genişlik, y] profili */
function sekiz(b: Buf, x: number, z: number, prof: [number, number][], s = 3, ice = false) {
  for (let i = 1; i < prof.length; i++) { const [a0, y0] = prof[i - 1], [a1, y1] = prof[i]; for (let k = 0; k < 8; k++) { const t = (k * PI) / 4, c = cos(t), q = sin(t), P = (a: number, y: number, e: number): P3 => [x + c * a - q * a * T8 * e, y, z + q * a + c * a * T8 * e], n: P3 = [c * (y1 - y0), a0 - a1, q * (y1 - y0)], w = a0 * T8, v = a1 * T8, L = hypot(a1 - a0, y1 - y0); if (ice) n.forEach((g, j) => { n[j] = -g; });
    const f = abs(y1 - y0) > 0.3; b.quad(P(a0, y0, -1), P(a0, y0, 1), P(a1, y1, 1), P(a1, y1, -1), n, [(k * 2.1 - w) / s, f ? y0 / s : 0, (k * 2.1 + w) / s, f ? y0 / s : 0, (k * 2.1 + v) / s, f ? y1 / s : L / s, (k * 2.1 - v) / s, f ? y1 / s : L / s]); } }
}
/** Kaburgalı kurşun kubbe ve alemi */
function kubbe(b: Kovalar, x: number, z: number, r: number, y: number, h: number, dilim: number, alem: number) {
  const P: [number, number][] = []; for (let i = 0; i <= 12; i++) { const t = (i / 12) * PI * 0.5; P.push([r * cos(t), y + h * sin(t)]); } b.kursun.lathe(x, z, P, 48, 2.4);
  for (let i = 0; i < dilim; i++) { const a = ((i + 0.5) / dilim) * 2 * PI; for (let k = 1; k < P.length - 1; k++) { const g = (j: number): P3 => [x + sin(a) * (P[j][0] + 0.01), P[j][1] + 0.01, z + cos(a) * (P[j][0] + 0.01)]; cubuk(b.kursun, g(k - 1), g(k), 0.035); } }
  const Y = y + h - 0.05, q = alem; b.altin.lathe(x, z, [[0.3 * q, Y], [0.1 * q, Y + 0.25 * q], [0.06 * q, Y + 0.3 * q], ...[0.62, 1.05, 1.4].flatMap((c, i) => { const R = (0.24 - i * 0.05) * q; return [[0.05 * q, Y + c * q - R], [R * 0.8, Y + c * q - R * 0.6], [R, Y + c * q], [R * 0.8, Y + c * q + R * 0.6], [0.05 * q, Y + c * q + R]] as [number, number][]; }), [0.02, Y + 1.75 * q]], 14);
  for (let i = 0; i < 14; i++) { const A = (t: number): P3 => { const u = -PI / 2 + 0.45 + t * (2 * PI - 0.9) + PI; return [x, Y + 1.98 * q + sin(u + PI) * -0.23 * q, z + cos(u + PI) * 0.23 * q]; }; cubuk(b.altin, A(i / 14), A((i + 1) / 14), 0.035 * q * sin(((i + 0.8) / 14.6) * PI) + 0.008); }
}
/** Pencere demiri */
function izgara(b: Buf, f: Frame, c: number, w: number, y0: number, h: number, d: number) { const P = (s: number, y: number): P3 => [f.o[0] + f.u[0] * s - f.n[0] * d, y, f.o[1] + f.u[1] * s - f.n[1] * d]; for (let i = 0; i <= 5; i++) cubuk(b, P(c - w / 2 + (w * i) / 5, y0), P(c - w / 2 + (w * i) / 5, y0 + h), 0.012); for (let i = 0; i <= 7; i++) cubuk(b, P(c - w / 2, y0 + (h * i) / 7), P(c + w / 2, y0 + (h * i) / 7), 0.012); }

/* ===================== türbe ===================== */
export function turbe(b: Kovalar) {
  const { x, z, a, ic, h, ust, h2 } = OKT, y0 = -0.5, ya = 4.6;
  for (let k = 0; k < 8; k++) {
    const F = yuz(x, z, a, k), I = yuz(x, z, ic, k, true), w = a * T8, v = ic * T8, alt: Hole[] = [], pen: Hole = { c: 0, w: 0.95, y0: 1.05, h: 1.45, kind: 'düz' };
    if (k === 0) alt.push({ c: 0, w: 1.5, y0: ZEMIN, h: 1.85, kind: 'yuvarlak' }); else if (k !== 1 && k !== 7) alt.push(pen);
    face(b.tas, F, -w, w, y0, ya, alt, a - ic, undefined, 3); face(b.siva, I, -v, v, 0, ya, alt, 0, undefined, 3);
    if (k > 1 && k < 7) { izgara(b.demir, F, 0, 0.95, 1.05, 1.45, 0.1); archFrame(b.silme, F, { c: 0, w: 1.5, y0: 0.75, h: 2.05, kind: 'yuvarlak' }, 0.75, 0.16, 0.07, 3); }
    if (k === 0) { const P = PENCERE.map((p): Hole => ({ c: p.s, w: p.w, y0: PENC_Y - PENC_H / 2, h: PENC_H - p.w / 2, kind: 'yuvarlak' })); face(b.tas, F, -w, w, ya, h, P, a - ic, undefined, 3); face(b.siva, I, -v, v, ya, h, P, 0, undefined, 3); for (const p of P) archFrame(b.silme, F, p, p.y0!, 0.13, 0.05, 3); }
    else { const p: Hole = { c: 0, w: 0.85, y0: 5.2, h: 0.85, kind: 'yuvarlak' }; face(b.tas, F, -w, w, ya, h, [p], 0.28, b.kafes, 3); face(b.siva, I, -v, v, ya, h, [p], 0.2, b.isik, 3); archFrame(b.silme, F, p, 5.2, 0.13, 0.05, 3); }
    face(b.tas, yuz(x, z, ust, k), -ust * T8, ust * T8, h, h2, [{ c: 0, w: 0.5, y0: 8.45, h: 0.5, kind: 'yuvarlak' }], 0.22, b.kafes, 3); archFrame(b.silme, yuz(x, z, ust, k), { c: 0, w: 0.5, y0: 8.45, h: 0.5, kind: 'yuvarlak' }, 8.45, 0.09, 0.04, 3);
  }
  sekiz(b.silme, x, z, [[a + 0.08, -0.5], [a + 0.08, 0.42], [a, 0.5]]); sekiz(b.silme, x, z, [[a, h - 0.42], [a + 0.1, h - 0.34], [a + 0.1, h - 0.2], [a + 0.2, h - 0.08]]); sekiz(b.kursun, x, z, [[a + 0.2, h - 0.08], [a + 0.32, h - 0.05], [a + 0.32, h + 0.05], [ust - 0.02, h + 0.32]]);
  sekiz(b.silme, x, z, [[ust, h2 - 0.36], [ust + 0.1, h2 - 0.28], [ust + 0.2, h2 - 0.06]]); sekiz(b.kursun, x, z, [[ust + 0.2, h2 - 0.06], [ust + 0.3, h2 - 0.03], [ust + 0.3, h2 + 0.07], [ust - 0.35, h2 + 0.3]]); kubbe(b, x, z, ust - 0.12, h2 + 0.12, 2.75, 28, 1);
  // iç kubbe ve silme
  sekiz(b.siva, x, z, [[ic, h - 0.25], [ic - 0.16, h - 0.1], [ic - 0.16, h]], 3, true); { const P: [number, number][] = []; for (let i = 0; i <= 12; i++) { const t = (i / 12) * PI * 0.5; P.push([(ic + 0.32) * cos(t), h - 0.02 + 2.5 * sin(t)]); } b.siva.lathe(x, z, P, 40, 3); }
  // bağlantı
  const B = BAG, zo = (B.z0 + B.z1) / 2, hw = (B.z1 - B.z0) / 2, by = 3.15, V = (i: number, e: number, r: number): [number, number] => { const t = -1 + (2 * i) / 14; return [zo + t * (hw + e), by + r * Math.sqrt(max(0, 1 - t * t * 0.92))]; };
  for (const s of [-1, 1]) { const F: Frame = { o: [0, s < 0 ? B.z0 : B.z1], u: [1, 0], n: [0, s] }; face(b.tas, F, B.x0 - 0.4, B.x1, -0.5, by + 0.1, [{ c: 2, w: 0.8, y0: 1.2, h: 1.1, kind: 'düz' }], 0.25, b.kafes, 3); face(b.silme, { ...F, o: [0, F.o[1] + s * 0.06] }, B.x0 - 0.2, B.x1, by, by + 0.22, [], 0, undefined, 3); face(b.siva, { o: [0, s < 0 ? 0.4 : 4], u: [1, 0], n: [0, -s] }, -1, B.x1, 0, 2.7, [], 0, undefined, 3); }
  for (let i = 0; i < 14; i++) { const [z0, p0] = V(i, 0.15, 1), [z1, p1] = V(i + 1, 0.15, 1), n: P3 = [0, z1 - z0, -(p1 - p0)]; b.kursun.quad([B.x0 - 0.3, p0, z0], [B.x1 + 0.4, p0, z0], [B.x1 + 0.4, p1, z1], [B.x0 - 0.3, p1, z1], n, [0, 0, 2, 0, 2, 0.2, 0, 0.2]); for (const X of [0.4, 1.4, 2.4, 3.4]) cubuk(b.kursun, [X, p0 + 0.02, z0], [X, p1 + 0.02, z1], 0.03);
    const S = (j: number): [number, number] => { const t = -1 + (2 * j) / 14; return [2.2 + t * 1.8, 2.7 + 0.8 * Math.sqrt(max(0, 1 - t * t))]; }, [q0, r0] = S(i), [q1, r1] = S(i + 1); b.siva.quad([-1, r0, q0], [B.x1 + 0.1, r0, q0], [B.x1 + 0.1, r1, q1], [-1, r1, q1], [0, -(q1 - q0), r1 - r0], [0, 0, 2, 0, 2, 0.2, 0, 0.2]); }
  b.tas.box(1.3, 0.1, 3.2, 1.55, 0.26, 0.26, 1, 0, 3); b.silme.box(1.3, 0.1, 4.75, 0.1, 0.33, 0.33, 1, 0, 3, true); b.tas.lathe(1.3, 0.1, [[0.3, 4.85], [0.24, 5.05], [0, 5.5]], 14, 3);
  // geçişler
  { const g: Hole = { c: 2.2, w: 1.9, y0: ZEMIN, h: 1.75, kind: 'yuvarlak' }; face(b.siva, { o: [B.x1 + 0.02, 0], u: [0, 1], n: [-1, 0] }, 0.4, 4, 0, 3.5, [g], 0.7, undefined, 3); face(b.siva, { o: [HOL.x0 + 0.7, 0], u: [0, 1], n: [1, 0] }, HOL.z0 + 0.9, HOL.z1 - 0.9, 0, HOL.s, [g], 0, undefined, 3); face(b.siva, { o: [-0.55, 0], u: [0, 1], n: [1, 0] }, 0.4, 4, 0, 3.5, [{ c: z, w: 1.5, y0: ZEMIN, h: 1.85, kind: 'yuvarlak' }], 0, undefined, 3); }
  sofa(b); oda(b); kule(b); sundurma(b); icerisi(b);
}
function sofa(b: Kovalar) {
  const { x0, x1, z0, z1 } = HOL, t = 0.9, E: Frame = { o: [x1, 0], u: [0, 1], n: [1, 0] }, top = 4.25, k: Hole = { c: KAPI.z, w: KAPI.w, y0: ZEMIN, h: KAPI.h, kind: 'düz' }, p: Hole = { c: 4.55, w: 1, y0: 1, h: 1.3, kind: 'düz' }, ty: Hole = { c: KAPI.z, w: KAPI.w, y0: 2.45, h: 0.12, kind: 'yuvarlak' };
  face(b.tas, E, z0, z1, -0.5, 2.38, [k, p], t, undefined, 3); face(b.tas, E, z0, z1, 2.38, dalga, [ty], 0.14, b.kafes, 3); izgara(b.demir, E, p.c, p.w, 1, 1.3, 0.1); archFrame(b.silme, E, { ...p, w: 1.5, y0: 0.75, h: 1.8, kind: 'yuvarlak' }, 0.75, 0.15, 0.06, 3);
  archFrame(b.silme, E, { c: KAPI.z, w: 1.72, y0: 0, h: 2.52, kind: 'yuvarlak' }, 0, 0.24, 0.1, 3); b.silme.box(x1 + 0.03, 2.95, 1.55, 0.62, 0.05, 0.42, 1, 0, 3, true); b.beyaz.box(x1 + 0.09, 2.95, 1.61, 0.5, 0.012, 0.36);
  // dalgalı üst silme ve arkası
  for (let i = 0; i < 40; i++) { const a = z0 + ((z1 - z0) * i) / 40, c = z0 + ((z1 - z0) * (i + 1)) / 40, A = dalga(a), C = dalga(c), n: P3 = [0, c - a, -(C - A)], q = (d: number, e: number, X0: number, X1: number, B: Buf) => { B.quad([X0, A + d, a], [X0, C + d, c], [X1, C + e, c], [X1, A + e, a], d === e ? n : [1, 0, 0], [a / 3, 0, c / 3, 0, c / 3, 0.2, a / 3, 0.2]); };
    q(0.14, 0.14, x1 + 0.2, x1 - 0.6, b.kursun); b.silme.quad([x1 + 0.2, A + 0.14, a], [x1 + 0.2, C + 0.14, c], [x1 + 0.2, C, c], [x1 + 0.2, A, a], [1, 0, 0], [a / 3, 0, c / 3, 0, c / 3, 0.05, a / 3, 0.05]); b.silme.quad([x1 + 0.2, A, a], [x1 + 0.2, C, c], [x1, C - 0.18, c], [x1, A - 0.18, a], [0.6, -1, 0], [a / 3, 0, c / 3, 0, c / 3, 0.1, a / 3, 0.1]);
    b.tas.quad([x1 - 0.55, 3.6, a], [x1 - 0.55, 3.6, c], [x1 - 0.55, C + 0.14, c], [x1 - 0.55, A + 0.14, a], [-1, 0, 0], [a / 3, 1.2, c / 3, 1.2, c / 3, C / 3, a / 3, A / 3]); }
  for (const s of [z0, z1]) b.tas.quad([x1, 3.6, s], [x1 - 0.55, 3.6, s], [x1 - 0.55, dalga(s) + 0.14, s], [x1, dalga(s) + 0.14, s], [0, 0, s === z0 ? -1 : 1], [0, 1.2, 0.2, 1.2, 0.2, dalga(s) / 3, 0, dalga(s) / 3]);
  for (const [f, c, d] of [[{ o: [0, z0], u: [1, 0], n: [0, -1] }, x0, x1], [{ o: [0, z1], u: [1, 0], n: [0, 1] }, x0, x1], [{ o: [x0, 0], u: [0, 1], n: [-1, 0] }, z0, z1]] as [Frame, number, number][]) face(b.tas, f, c, d, -0.5, top, f.n[1] < 0 ? [{ c: 7, w: 0.85, y0: 1.2, h: 1.2, kind: 'düz' }] : f.n[0] ? [{ c: 2.2, w: 1.9, y0: ZEMIN, h: 1.75, kind: 'yuvarlak' }] : [], 0.25, f.n[0] ? undefined : b.kafes, 3);
  // kırma kurşun çatı, alçak kasnak ve küçük kubbe
  const cx = 8.1, cz = 2.8, r = 1.75, e = 0.22, R: [V2, V2][] = [[[x0 - e, z0 - e], [cx - r, cz - r]], [[x1 - 0.55, z0 - e], [cx + r, cz - r]], [[x1 - 0.55, z1 + e], [cx + r, cz + r]], [[x0 - e, z1 + e], [cx - r, cz + r]]];
  for (let i = 0; i < 4; i++) { const [A, a] = R[i], [B, c] = R[(i + 1) % 4], mx = (A[0] + B[0]) / 2 - cx, mz = (A[1] + B[1]) / 2 - cz; b.kursun.quad([A[0], top, A[1]], [B[0], top, B[1]], [c[0], 5.35, c[1]], [a[0], 5.35, a[1]], [mx * 0.3, 3, mz * 0.3], [0, 0, 3, 0, 2, 1, 1, 1]); b.kursun.quad([A[0], top, A[1]], [B[0], top, B[1]], [B[0], top - 0.12, B[1]], [A[0], top - 0.12, A[1]], [mx, 0, mz], [0, 0, 3, 0, 3, 0.1, 0, 0.1]);
    for (let j = 0; j <= 5; j++) { const f = j / 5, p = (u: V2, v: V2): V2 => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f], [px, pz] = p(A, B), [qx, qz] = p(a, c); cubuk(b.kursun, [px, top + 0.03, pz], [qx, 5.38, qz], 0.035); } }
  b.kursun.flat([[cx - r, cz - r], [cx + r, cz - r], [cx + r, cz + r], [cx - r, cz + r]], 5.35, 3); sekiz(b.tas, cx, cz, [[1.55, 5.3], [1.55, 5.75]]); sekiz(b.kursun, cx, cz, [[1.6, 5.72], [1.72, 5.75], [1.72, 5.83], [1.4, 5.9]]); kubbe(b, cx, cz, 1.52, 5.84, 0.95, 16, 0.6);
  // iç yüz
  const S = HOL.s - 0.3; face(b.siva, { o: [x1 - t, 0], u: [0, 1], n: [-1, 0] }, z0 + t, z1 - t, 0, S, [k, p], 0, undefined, 3); face(b.siva, { o: [0, z0 + t], u: [1, 0], n: [0, 1] }, x0 + 0.7, x1 - t, 0, S, [{ c: 7, w: 0.85, y0: 1.2, h: 1.2, kind: 'düz' }], 0.3, b.isik, 3); face(b.siva, { o: [0, z1 - t], u: [1, 0], n: [0, -1] }, x0 + 0.7, x1 - t, 0, S, [], 0, undefined, 3); b.siva.flat([[x0 + 0.7, z0 + t], [x1 - t, z0 + t], [x1 - t, z1 - t], [x0 + 0.7, z1 - t]], S, 3, true);
  // kapı kanadı: içeri açık
  for (const s of [-1, 1]) { const zk = KAPI.z + s * (KAPI.w / 2 - 0.03); b.yesil.box(x1 - 0.42, zk, ZEMIN, 2.1, 0.34, 0.03); for (const y of [0.35, 1.05, 1.7]) b.yesil.box(x1 - 0.42, zk - s * 0.035, y, 0.45, 0.24, 0.012); }
}
function oda(b: Kovalar) {
  const { x0, x1, z0, z1, h } = ODA, w: Hole = { c: 0, w: 0.9, y0: 1, h: 1.25, kind: 'düz' };
  for (const [f, c, d, p] of [[{ o: [x1 - 0.12, 0], u: [0, 1], n: [1, 0] }, z0, z1, (z0 + z1) / 2], [{ o: [0, z1], u: [1, 0], n: [0, 1] }, x0, x1 - 0.12, (x0 + x1) / 2], [{ o: [x0, 0], u: [0, 1], n: [-1, 0] }, z0, z1, (z0 + z1) / 2]] as [Frame, number, number, number][]) { face(b.tas, f, c, d, -0.5, h, [{ ...w, c: p }], 0.3, b.cam, 3); izgara(b.demir, f, p, 0.9, 1, 1.25, 0.1); archFrame(b.silme, f, { c: p, w: 1.4, y0: 0.75, h: 1.75, kind: 'yuvarlak' }, 0.75, 0.15, 0.06, 3); }
  const cx = (x0 + x1 - 0.12) / 2, cz = (z0 + z1) / 2, hu = (x1 - 0.12 - x0) / 2; b.silme.box(cx, cz, h - 0.25, 0.2, hu + 0.1, 2.55, 1, 0, 3, true); b.kursun.box(cx, cz, h - 0.05, 0.12, hu + 0.24, 2.68, 1, 0, 3, true);
  sekiz(b.tas, cx, cz, [[2.15, h], [2.15, h + 0.85]]); for (let k = 0; k < 8; k += 2) { const F = yuz(cx, cz, 2.17, k); face(b.kafes, F, -0.22, 0.22, h + 0.25, h + 0.65, [], 0, undefined, 0.5); }
  sekiz(b.kursun, cx, cz, [[2.18, h + 0.8], [2.38, h + 0.84], [2.38, h + 0.92], [2, h + 1.02]]); kubbe(b, cx, cz, 2.1, h + 0.94, 1.45, 18, 0.7);
}
function kule(b: Kovalar) {
  const { x, z, r0, r1, y0, y1, tepe } = KULE, m = y1; sekiz(b.tas, x, z, [[1.36, -0.5], [1.3, y0 - 0.5]]); sekiz(b.silme, x, z, [[1.36, -0.5], [1.48, -0.5], [1.48, 0.42], [1.36, 0.5]]); sekiz(b.silme, x, z, [[1.3, y0 - 0.5], [1.42, y0 - 0.38], [1.42, y0 - 0.22], [r0, y0]]); sekiz(b.tas, x, z, [[r0, y0], [r1, m]]);
  sekiz(b.silme, x, z, [[r1, m - 0.3], [r1 + 0.16, m - 0.12], [r1 + 0.16, m], [r1 - 0.2, m]]); const a = 0.74, w = a * T8, H: Hole = { c: 0, w: 0.4, y0: m + 0.32, h: 0.68, kind: 'yuvarlak' };
  for (let k = 0; k < 8; k++) { face(b.tas, yuz(x, z, a, k), -w, w, m, m + 1.42, [H], 0.14, undefined, 3); face(b.tas, yuz(x, z, a - 0.14, k, true), -(a - 0.14) * T8, (a - 0.14) * T8, m, m + 1.42, [H], 0, undefined, 3); }
  sekiz(b.silme, x, z, [[a, m + 1.34], [a + 0.17, m + 1.44], [a + 0.17, m + 1.54], [a, m + 1.56]]); b.tas.flat([[x - 0.6, z - 0.6], [x + 0.6, z - 0.6], [x + 0.6, z + 0.6], [x - 0.6, z + 0.6]], m + 1.42, 3, true); sekiz(b.tas, x, z, [[a + 0.02, m + 1.56], [0.42, m + 2.15], [0.05, tepe - 0.4]]);
  b.altin.lathe(x, z, [[0.1, tepe - 0.45], [0.12, tepe - 0.35], [0.03, tepe - 0.25], [0.08, tepe - 0.15], [0.02, tepe - 0.05], [0.01, tepe + 0.25]], 10); cubuk(b.demir, [x, m, z], [x, AYNA[1] - 0.24, z], 0.03);
}
/** Avlunun iç köşesindeki kurşun örtülü sundurma */
function sundurma(b: Kovalar) { const x0 = 0.6, x1 = 3.95, z0 = 5.15, z1 = 7.5; b.kursun.box((x0 + x1) / 2, (z0 + z1) / 2, 2.75, 0.14, (x1 - x0) / 2 + 0.25, (z1 - z0) / 2 + 0.25, 1, 0, 3, true); for (let i = 0; i <= 8; i++) cubuk(b.kursun, [x0 - 0.2 + (i * 3.75) / 8, 2.92, z0 - 0.25], [x0 - 0.2 + (i * 3.75) / 8, 2.92, z1 + 0.25], 0.03); for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0 + 0.1, z1]) { b.silme.lathe(x, z, [[0.17, 0], [0.17, 0.14], [0.11, 0.2], [0.1, 2.45], [0.17, 2.6], [0.17, 2.75]], 14, 3); } }

/* ===================== türbenin içi ===================== */
const TOPUZ = (r: number, y: number, h: number): [number, number][] => [[r * 0.35, y], [r * 0.4, y + h * 0.18], [r * 0.95, y + h * 0.3], [r, y + h * 0.42], [r * 0.8, y + h * 0.55], [r * 0.45, y + h * 0.62], [r * 0.62, y + h * 0.7], [r * 0.7, y + h * 0.8], [r * 0.45, y + h * 0.92], [0, y + h]];
function icerisi(b: Kovalar) {
  const { x, z, ic } = OKT; { const P: V2[] = []; for (let k = 0; k < 8; k++) { const t = ((k + 0.5) * PI) / 4, r = ic / cos(PI / 8); P.push([x + cos(t) * r, z + sin(t) * r]); } b.hali.flat(P, ZEMIN, 2); } b.hali.flat([[-1.6, 0.85], [-0.55, 0.85], [-0.55, 2.35], [-1.6, 2.35]], ZEMIN, 2); b.hali.flat([[-0.55, 0.4], [4.5, 0.4], [4.5, 4], [-0.55, 4]], ZEMIN, 2); b.hali.flat([[4.5, 1.2], [5.2, 1.2], [5.2, 3.2], [4.5, 3.2]], ZEMIN, 2); b.hali.flat([[5.2, HOL.z0 + 0.9], [11.1, HOL.z0 + 0.9], [11.1, HOL.z1 - 0.9], [5.2, HOL.z1 - 0.9]], ZEMIN, 2); b.bazalt.box(11.6, KAPI.z, -0.2, 0.2 + ZEMIN, 0.55, 0.7);
  // oyma ahşap duvar kaplaması
  for (let k = 0; k < 8; k++) { const F = yuz(x, z, ic - 0.05, k, true), v = (ic - 0.05) * T8; for (const [p, q] of k === 0 ? [[-v, -0.85], [0.85, v]] : [[-v, v]]) { face(b.ahsap, F, p, q, ZEMIN, 1, [], 0, undefined, 1.1); const m = (p + q) / 2; b.ahsap.box(F.o[0] + F.u[0] * m, F.o[1] + F.u[1] * m, 1, 0.06, (q - p) / 2, 0.06, F.u[0], F.u[1], 1.1); } }
  for (const s of [0.4, 4]) b.ahsap.box(2, s + (s < 1 ? 0.03 : -0.03), ZEMIN, 0.9, 2.5, 0.03, 1, 0, 1.1); for (const s of [HOL.z0 + 0.93, HOL.z1 - 0.93]) b.ahsap.box(8.15, s, ZEMIN, 0.9, 2.95, 0.03, 1, 0, 1.1);
  // sandukalar: beşik biçimli kapak, baş ve ayak dikmeleri
  SAND.zs.forEach((c, i) => { const boy = i === SAND.fakir ? 1 : 0.9, x0 = SAND.bas, x1 = SAND.ayak, w = 0.31, h = 0.62 * boy, t = 1.02 * boy, y = ZEMIN; b.ahsap.box((x0 + x1) / 2, c, y, 0.12, (x1 - x0) / 2 + 0.1, w + 0.08, 1, 0, 1.1); b.ahsap.box((x0 + x1) / 2, c, y + 0.12, h - 0.12, (x1 - x0) / 2, w, 1, 0, 1.1);
    for (const s of [-1, 1]) b.ahsap.quad([x0, y + h, c + s * w], [x1, y + h, c + s * w], [x1, y + t, c], [x0, y + t, c], [0, 0.7, s], [0, 0, 2.2, 0, 2.2, 0.45, 0, 0.45]); for (const X of [x0, x1]) b.ahsap.v3([X, y + h, c - w], [X, y + h, c + w], [X, y + t, c], [X === x0 ? -1 : 1, 0, 0], 1.1); cubuk(b.ahsap, [x0, y + t + 0.01, c], [x1, y + t + 0.01, c], 0.025);
    b.ahsap.box(x0, c, y, 1.22 * boy, 0.05, 0.16, 1, 0, 1.1); b.ahsap.lathe(x0, c, TOPUZ(0.17 * boy, y + 1.18 * boy, 0.72 * boy), 20, 1.1); b.ahsap.box(x1, c, y, 0.95 * boy, 0.04, 0.13, 1, 0, 1.1); b.ahsap.lathe(x1, c, TOPUZ(0.09, y + 0.92 * boy, 0.32), 14, 1.1); });
  // çevre parmaklığı
  { const { x0, x1, z0, z1 } = RAY, y = ZEMIN, K: V2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; K.forEach((p, i) => { const q = K[(i + 1) % 4], L = hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(L / 0.8)), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L; b.ahsap.box(p[0], p[1], y, 1, 0.06, 0.06, 1, 0, 1.1); b.ahsap.lathe(p[0], p[1], TOPUZ(0.08, y + 0.98, 0.26), 12, 1.1); for (const h of [0.08, 0.86]) b.ahsap.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y + h, 0.07, L / 2, 0.035, ux, uz, 1.1, true); b.ahsap.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y + 0.15, 0.71, L / 2, 0.022, ux, uz, 0.72); for (let k = 1; k < n; k++) { const f = (k * L) / n; b.ahsap.box(p[0] + ux * f, p[1] + uz * f, y + 0.15, 0.71, 0.035, 0.032, ux, uz, 1.1); } }); }
  // avize
  { const y = 4.35; cubuk(b.altin, [x, y + 0.6, z], [x, 9.9, z], 0.012); b.altin.lathe(x, z, [[0.03, y + 0.65], [0.12, y + 0.5], [0.05, y + 0.35], [0.16, y + 0.12], [0.04, y]], 14); for (const [n, r, h] of [[12, 0.62, 0.12], [7, 0.36, 0.38]]) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, X = x + cos(a) * r, Z = z + sin(a) * r; cubuk(b.altin, [x, y + h, z], [X, y + h - 0.02, Z], 0.01); b.isik.lathe(X, Z, [[0.02, y + h], [0.028, y + h + 0.06], [0, y + h + 0.17]], 6); b.beyaz.lathe(X, Z, [[0, y + h - 0.18], [0.03, y + h - 0.1], [0, y + h - 0.02]], 5); } }
  // çerçeveli levhalar
  for (const [k, s, w, h, y] of [[1, 0, 0.9, 0.55, 2.2], [7, 0, 0.7, 0.9, 2], [4, -1.05, 0.42, 0.6, 2], [4, 1.05, 0.42, 0.6, 2], [3, 1, 0.4, 0.5, 2.2]]) { const F = yuz(x, z, ic - 0.03, k, true), X = F.o[0] + F.u[0] * s, Z = F.o[1] + F.u[1] * s; b.altin.box(X, Z, y, h, w / 2, 0.03, F.u[0], F.u[1], 1, true); b.demir.box(X + F.n[0] * 0.02, Z + F.n[1] * 0.02, y + 0.05, h - 0.1, w / 2 - 0.05, 0.02, F.u[0], F.u[1]); for (let i = 0; i < 3; i++) b.altin.box(X + F.n[0] * 0.035, Z + F.n[1] * 0.035, y + 0.14 + (i * (h - 0.24)) / 2.4, 0.035, (w / 2 - 0.12) * (0.7 + 0.3 * sin(i * 5)), 0.008, F.u[0], F.u[1]); }
}

/* ===================== türbenin çevresi ===================== */
/** Çizgi boyunca taş duvar */
function duvar(b: Buf, L: V2[], h: number, w: number, kap?: Buf) { for (let i = 1; i < L.length; i++) { const [p, q] = [L[i - 1], L[i]], l = hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / 3), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = p[0] + (q[0] - p[0]) * f, z = p[1] + (q[1] - p[1]) * f, y = max(natural(x - ux * 1.4, z - uz * 1.4), natural(x + ux * 1.4, z + uz * 1.4)); b.box(x, z, y - 1.4, h + 1.4, l / n / 2 + 0.02, w, ux, uz, 3); kap?.box(x, z, y + h, 0.1, l / n / 2 + 0.03, w + 0.06, ux, uz, 3, true); } } }
export const DOSEME = { x0: -13.4, x1: 20, z0: -6.4, z1: 13.6 };
const mezarlar: { x: number; z: number; s: number; t: number }[] = (() => { const r = rng(5), L: { x: number; z: number; s: number; t: number }[] = []; for (const [x0, x1, z0, z1, n] of [[23, 76, 7.5, 26, 95], [27, 78, -20, -4.5, 80], [80, 118, -22, -5, 40], [24, 60, 30, 62, 60], [15.4, 19.6, 5.2, 12, 5]]) for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + Math.round((r() * (z1 - z0)) / 2.6) * 2.6 + r() * 0.5; if (nearestOn(YOL, x, z) > 2.8 && !L.some((q) => abs(q.x - x) < 2.2 && abs(q.z - z) < 1.1)) L.push({ x, z, s: 0.7 + r() * 0.5, t: (r() - 0.5) * 0.2 }); } return L; })();
export function cevre(b: Kovalar) {
  const D = DOSEME, H = HAZIRE; duvar(b.tas, KORKULUK, 0.75, 0.2, b.beyaz); duvar(b.tas, [[H.x0, H.z0], [H.x1, H.z0], [H.x1, H.z1], [H.x0, H.z1], [H.x0, H.z0]], 0.7, 0.18, b.beyaz); for (const L of BAHCE) duvar(b.moloz, L, 1.3, 0.25);
  // döşemenin kenar taşı ve oturma sekileri
  for (const [p, q] of [[[D.x0, D.z1], [H.x0, D.z1]], [[D.x0, D.z0], [D.x0, D.z1]]] as [V2, V2][]) duvar(b.beyaz, [p, q], 0.14, 0.14); for (const [x, z, a] of [[-11.6, 1.6, 0], [-11.6, 6, 0], [13.6, 12.4, 1], [2, 11, 1]]) { b.silme.box(x, z, 0.36, 0.1, a ? 0.95 : 0.26, a ? 0.26 : 0.95, 1, 0, 3, true); for (const s of [-0.7, 0.7]) b.bazalt.box(x + (a ? s : 0), z + (a ? 0 : s), -0.1, 0.46, 0.16, 0.16); }
  // doğu yolu: gri döşeme, beyaz kenar ve enine beyaz kuşaklar
  const P: number[][] = []; for (let i = 1; i < YOL.length; i++) { const [p, q] = [YOL[i - 1], YOL[i]], l = hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / 1.2); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const f = k / n; P.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, (q[0] - p[0]) / l, (q[1] - p[1]) / l]); } }
  for (let i = 1; i < P.length; i++) { const Q = (j: number, s: number, e: number): P3 => { const [x, z, ux, uz] = P[j]; return [x - uz * s, natural(x, z) + e, z + ux * s]; }, sr = (B: Buf, s0: number, s1: number, e: number) => B.quad(Q(i - 1, s0, e), Q(i, s0, e), Q(i, s1, e), Q(i - 1, s1, e), [0, 1, 0], [i * 0.4, s0 / 3, i * 0.4 + 0.4, s0 / 3, i * 0.4 + 0.4, s1 / 3, i * 0.4, s1 / 3]); sr(b.bazalt, -1.9, 1.9, 0.06); for (const s of [-1, 1]) { sr(b.beyaz, s * 1.9, s * 2.08, 0.15); b.beyaz.quad(Q(i - 1, s * 1.9, 0.06), Q(i, s * 1.9, 0.06), Q(i, s * 1.9, 0.15), Q(i - 1, s * 1.9, 0.15), [0, 0, -s], [0, 0, 1, 0, 1, 0.1, 0, 0.1]); b.beyaz.quad(Q(i - 1, s * 2.08, -0.5), Q(i, s * 2.08, -0.5), Q(i, s * 2.08, 0.15), Q(i - 1, s * 2.08, 0.15), [0, 0, s], [0, 0, 1, 0, 1, 0.1, 0, 0.1]); }
    if (i % 4 === 0) { const [x, z, ux, uz] = P[i], A = (s: number, d: number): P3 => { const X = x + ux * d, Z = z + uz * d; return [X - uz * s, natural(X, Z) + 0.068, Z + ux * s]; }; b.beyaz.quad(A(-1.9, -0.14), A(-1.9, 0.14), A(1.9, 0.14), A(1.9, -0.14), [0, 1, 0], [0, 0, 1, 0, 1, 0.1, 0, 0.1]); }
    if (i % 5 === 0) for (const s of [-2.35, 2.35]) { const [x, , z] = Q(i, s, 0), y = natural(x, z); b.beyaz.lathe(x, z, [[0.1, y - 0.3], [0.1, y + 0.42], [0.07, y + 0.5], [0, y + 0.53]], 10); } }
  // mezarlar: uzun kenarı doğu-batı, baş taşı batıda
  for (const { x, z, s, t } of mezarlar) { const y = natural(x, z), ux = cos(t), uz = sin(t); b.beyaz.box(x, z, y - 0.4, 0.4 + 0.16 * s, 0.95, 0.36, ux, uz, 2); b.beyaz.box(x - ux * 0.95, z - uz * 0.95, y - 0.3, 0.3 + 0.85 * s, 0.05, 0.25, ux, uz, 2); b.beyaz.box(x + ux * 0.95, z + uz * 0.95, y - 0.3, 0.3 + 0.5 * s, 0.05, 0.2, ux, uz, 2); }
  // yeşil parmaklıklı mezar
  { const x = 25.5, z = 5.6, y = natural(x, z); for (const [p, q] of [[[-1.3, -0.8], [1.3, -0.8]], [[1.3, -0.8], [1.3, 0.8]], [[1.3, 0.8], [-1.3, 0.8]], [[-1.3, 0.8], [-1.3, -0.8]]]) { const n = Math.round(hypot(q[0] - p[0], q[1] - p[1]) / 0.16), P = (f: number, h: number): P3 => [x + p[0] + (q[0] - p[0]) * f, y + h, z + p[1] + (q[1] - p[1]) * f]; for (const h of [0.15, 1.05]) cubuk(b.yesil, P(0, h), P(1, h), 0.022); for (let i = 0; i <= n; i++) cubuk(b.yesil, P(i / n, i === 0 ? -0.2 : 0.15), P(i / n, 1.18), 0.012); } }
}
/** Evler: OpenStreetMap ayak izleri; türbenin çevresindeki boş sokaklara aynı ölçüde temsilî evler */
export function koy(b: Kovalar, low: boolean) {
  const r = rng(23), L = EVLER.map((e) => [...e]); for (const [w, Y] of YOLLAR) if (w >= 5) for (let i = 1; i < Y.length; i++) { const [p, q] = [Y[i - 1], Y[i]], l = hypot(q[0] - p[0], q[1] - p[1]); for (let d = 9; d < l - 6; d += 21) for (const s of [-1, 1]) { if (r() < 0.42) continue; const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, o = (w / 2 + 9 + r() * 5) * s, x = p[0] + ux * d - uz * o, z = p[1] + uz * d + ux * o, u = 5 + r() * 3; if (hypot(x, z) > 850 || (x > -46 && x < 135 && z > -75 && z < 62)) continue; if (YOLLAR.some(([g, K]) => nearestOn(K, x, z) < g / 2 + 6) || L.some((e) => hypot(e[0] - x, e[1] - z) < max(e[2], e[3]) + 9)) continue; L.push([x, z, u, 4.5 + r() * 2, atan2(uz, ux)]); } }
  for (const [x, z, a, c, t] of L) { const d = hypot(x, z); if (low && d > 520 && d < 2000) { r(); continue; } const kat = 1 + floor(r() * 2.6), h = kat * 3, v = 0.42 + r() * 0.24, w = r(), ux = cos(t), uz = sin(t), y = min(natural(x + a, z), natural(x - a, z), natural(x, z)) + 0.6;
    b.ev.tint = w < 0.45 ? [v, v * 0.97, v * 0.9] : w < 0.8 ? [v * 0.95, v * 0.8, v * 0.58] : [v * 0.72, v * 0.68, v * 0.62]; b.ev.box(x, z, y - 5, h + 5, a, c, ux, uz); b.ev.tint = [0.5, 0.48, 0.45]; b.ev.box(x, z, y + h, 0.22, a + 0.3, c + 0.3, ux, uz, 5, true); if (d > 480) continue;
    b.ev.tint = [0.1, 0.11, 0.13]; for (let f = 0; f < h - 1; f += 3) for (const s of [-1, 1]) { for (let q = -a + 1.3; q < a - 0.8; q += 2.7) b.ev.box(x + ux * q - uz * (c + 0.02) * s, z + uz * q + ux * (c + 0.02) * s, y + f + 1, 1.2, 0.5, 0.04, ux, uz); for (let q = -c + 1.3; q < c - 0.8; q += 2.7) b.ev.box(x - uz * q + ux * (a + 0.02) * s, z + ux * q + uz * (a + 0.02) * s, y + f + 1, 1.2, 0.04, 0.5, ux, uz); }
    if (w < 0.4) { b.ev.tint = [0.75, 0.75, 0.75]; b.ev.box(x + ux * a * 0.5, z + uz * a * 0.5, y + h + 0.8, 1, 0.5, 0.5, ux, uz, 5, true); } }
  return L;
}

/* ===================== Kal'at-ül Üstad ===================== */
const S1 = DU[1] > 0 ? -1 : 1;
/** Duvarın yatay ekseni (kuzeye) */
export const WU: V2 = [DU[0] * S1, DU[1] * S1];
export const TABAN = kayalik(DUVAR.x, DUVAR.z);
/** Üst kenar düzensiz; kuzey (soldan bakınca) ucu alçalır */
const ustu = (s: number) => DUVAR.h * (1 - 0.42 * sm(1.1, 2.9, s) - 0.1 * sm(-2, -2.8, s)) + 0.14 * n2(s * 1.7, 4);
/** Kuru örgü: yassı kireçtaşı bloklar; pencere boş */
export function kuruDuvar() {
  const r = rng(77), T: Yer[] = [], { boy, kalin, pen } = DUVAR, dizi = (q0: number, yon: number) => { for (let y = -0.12, j = 0; y < DUVAR.h + 0.2; j++) { const h = 0.1 + r() * 0.11; for (let s = -boy / 2 - (j % 2) * 0.15; s < boy / 2;) { let w = 0.24 + r() * 0.42; const py = y + h > pen.y - 0.02 && y < pen.y + pen.h - 0.02, p0 = pen.s - pen.w / 2, p1 = pen.s + pen.w / 2; if (py && s < p0 && s + w > p0) w = p0 - s; if (py && s >= p0 - 0.01 && s < p1) { s = p1; continue; } if (w > 0.07 && y + h * 0.5 < ustu(s + w / 2)) { const d = 0.42 + r() * 0.1, q = q0 + yon * (r() * 0.07 - 0.03 - d / 2), c = s + w / 2; const [x, z] = dw(c, q); T.push({ p: [x, TABAN + y + h / 2, z], s: [w * 0.99, h * 1.03, d], r: [(r() - 0.5) * 0.05, atan2(-WU[1], WU[0]) + (r() - 0.5) * 0.06, (r() - 0.5) * 0.04] }); } s += w; } y += h; } };
  dizi(kalin / 2, 1); dizi(-kalin / 2, -1);
  // pencere lentosu, uçlar ve dibindeki döküntü
  const koy = (s: number, q: number, y: number, w: number, h: number, d: number, e = 0) => { const [x, z] = dw(s, q); T.push({ p: [x, y, z], s: [w, h, d], r: [0, atan2(-WU[1], WU[0]) + e, 0] }); }; koy(pen.s, 0.1, TABAN + pen.y + pen.h + 0.06, 0.95, 0.15, 1); koy(pen.s, 0, TABAN + pen.y - 0.07, 0.8, 0.13, 1.12);
  for (const e of [-1, 1]) for (let y = 0; y < ustu(e * 2.7) - 0.1; y += 0.17) koy(e * (boy / 2 - 0.12), 0, TABAN + y, 0.36 + r() * 0.12, 0.18, kalin * 0.95, r() * 0.06);
  for (let i = 0; i < 34; i++) { const s = (r() - 0.5) * 6.4, q = (r() < 0.6 ? 1 : -1) * (0.8 + r() * 1.2), [x, z] = dw(s, q), h = 0.08 + r() * 0.14; T.push({ p: [x, kayalik(x, z) + h * 0.3, z], s: [0.2 + r() * 0.4, h, 0.2 + r() * 0.3], r: [r() * 0.3, r() * 6, r() * 0.3] }); }
  return T;
}
/** Duvarın çekirdeği ve mızrak uçlu demir çevresi */
export function duvarCevresi(b: Kovalar) {
  const { boy, pen } = DUVAR, k = (s0: number, s1: number, y0: number, y1: number) => { const n = Math.ceil((s1 - s0) / 0.4); for (let i = 0; i < n; i++) { const a = s0 + ((s1 - s0) * i) / n, c = s0 + ((s1 - s0) * (i + 1)) / n, t = min(y1, min(ustu(a), ustu(c)) - 0.22), [x, z] = dw((a + c) / 2, 0); if (t > y0) b.bazalt.box(x, z, TABAN + y0, t - y0, (c - a) / 2, 0.36, WU[0], WU[1], 3, true); } }, p0 = pen.s - pen.w / 2 - 0.1, p1 = pen.s + pen.w / 2 + 0.1; k(-boy / 2 + 0.15, p0, -0.4, 9); k(p1, boy / 2 - 0.15, -0.4, 9); k(p0, p1, -0.4, pen.y - 0.1); k(p0, p1, pen.y + pen.h + 0.1, 9);
  const K: V2[] = [dw(-4.4, 3.2), dw(4.4, 3.2), dw(4.4, -2.2), dw(-4.4, -2.2)]; K.forEach((p, i) => { const q = K[(i + 1) % 4], L = hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / 0.15), m = Math.round(L / 2.2), P = (f: number, h: number): P3 => { const x = p[0] + (q[0] - p[0]) * f, z = p[1] + (q[1] - p[1]) * f; return [x, kayalik(x, z) + h, z]; }; for (let j = 0; j < m; j++) { for (const h of [0.16, 1.12]) cubuk(b.demir, P(j / m, h), P((j + 1) / m, h), 0.02); cubuk(b.demir, P(j / m, 0.16), P((j + 1) / m, 1.12), 0.012); cubuk(b.demir, P(j / m, -0.3), P(j / m, 1.4), 0.032); }
    for (let j = 1; j < n; j++) { const a = P(j / n, 0.05); cubuk(b.demir, a, P(j / n, 1.28), 0.009); b.demir.lathe(a[0], a[2], [[0.026, a[1] + 1.22], [0, a[1] + 1.38]], 4); } });
}
/** Yolun ve tepenin çevresi için dağınık taşlar */
export function taslar(low: boolean) { const r = rng(9), T: Yer[] = []; for (let i = 0; i < (low ? 90 : 320); i++) { const x = 2786 + r() * 50, z = DUVAR.z - 34 + r() * 68, q = (x - DUVAR.x) * DN[0] + (z - DUVAR.z) * DN[1], s = (x - DUVAR.x) * WU[0] + (z - DUVAR.z) * WU[1]; if (abs(s) < 4 && q > -2 && q < 3) continue; const k = 0.1 + r() ** 3 * 0.75; T.push({ p: [x, kayalik(x, z) + k * 0.08, z], s: [k * (1 + r()), k * 0.45, k], r: [(r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3] }); } return T; }
