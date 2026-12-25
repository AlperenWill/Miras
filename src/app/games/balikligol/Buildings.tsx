/**
 * Balıklıgöl — yapılar: Rızvaniye Camii ve medresesi, kıyı revakları, Halilürrahman Camii ve batı medresesi.
 * Yerler OpenStreetMap planından; cephe ölçüleri (kemer aralığı, pencere, silme, kubbe, minare yüksekliği) fotoğraflardan okundu, yaklaşıktır.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { Buf, archDrop, archFrame, face, type Arch, type Frame, type Hole, type P3 } from '../shared/archgeo';
import { ARCADES, COURT, COURTYARD, EAST_ARC, FT, HALIL, HALL, KIOSK, MINARET, MOSQUE_COLS, PORCH_COLS, ROW, SHORE, WATER_Y, WEST, at, hal, type V2 } from './site';
import type { Mats } from './mats';

const SC = 4, PI = Math.PI, C0: P3 = [1, 1, 1], CREAM: P3 = [0.8, 0.69, 0.52], PALE: P3 = [0.86, 0.79, 0.66], ASH: P3 = [0.62, 0.57, 0.49];
const { hypot, sin, cos, min, max } = Math;
/** Malzeme başına tek ağ */
class Kit {
  stone = new Buf(true); inner = new Buf(true); plain = new Buf(true); win = new Buf(); door = new Buf(); lead = new Buf(); water = new Buf(); metal = new Buf(); wood = new Buf(); lattice = new Buf(); dark = new Buf(); light = new Buf(); carpet = new Buf(); paving = new Buf(true);
  tint(c: P3) { this.stone.tint = c; this.plain.tint = c; return this; }
}
const flip = (f: Frame, d: number): Frame => ({ o: [f.o[0] - f.n[0] * d, f.o[1] - f.n[1] * d], u: f.u, n: [-f.n[0], -f.n[1]] });
const pt = (f: Frame, s: number, y: number, d = 0): P3 => [f.o[0] + f.u[0] * s + f.n[0] * d, y, f.o[1] + f.u[1] * s + f.n[1] * d];
/** Cepheye yapışık düz levha (d: dışa mesafe) */
const panel = (b: Buf, f: Frame, s0: number, s1: number, y0: number, y1: number, d: number, uv?: number[]) => b.quad(pt(f, s0, y0, d), pt(f, s1, y0, d), pt(f, s1, y1, d), pt(f, s0, y1, d), [f.n[0], 0, f.n[1]], uv ?? [s0 / SC, y0 / SC, s1 / SC, y0 / SC, s1 / SC, y1 / SC, s0 / SC, y1 / SC]);
/** Cephe boyunca kutu: s0..s1, y0..y1, d0..d1 (dışa) */
function bar(b: Buf, f: Frame, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number) { const m = pt(f, (s0 + s1) / 2, 0, (d0 + d1) / 2); b.box(m[0], m[2], y0, y1 - y0, (s1 - s0) / 2, Math.abs(d1 - d0) / 2, f.u[0], f.u[1], SC, true); }
/** İki yüzlü, üstü kapalı duvar */
function wall(b: Buf, f: Frame, s0: number, s1: number, y0: number, y1: number, holes: Hole[], th: number, back = b) {
  face(b, f, s0, s1, y0, y1, holes, th, undefined, SC); face(back, flip(f, th), s0, s1, y0, y1, holes, 0, undefined, SC);
  b.quad(pt(f, s0, y1), pt(f, s1, y1), pt(f, s1, y1, -th), pt(f, s0, y1, -th), [0, 1, 0], [s0 / SC, 0, s1 / SC, 0, s1 / SC, th / SC, s0 / SC, th / SC]);
  for (const [s, k] of [[s0, -1], [s1, 1]]) b.quad(pt(f, s, y0), pt(f, s, y0, -th), pt(f, s, y1, -th), pt(f, s, y1), [f.u[0] * k, 0, f.u[1] * k], [0, y0 / SC, th / SC, y0 / SC, th / SC, y1 / SC, 0, y1 / SC]);
}
/** Kapalı kütle: dört yüz + çatı. Köşeler saat yönü önemsiz; holes[i]: i. kenardaki girintiler */
function mass(k: Kit, p: V2[], y0: number, y1: number, holes: (Hole[] | undefined)[] = [], depth = 0.24, roof: P3 = ASH) {
  const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length, fr: Frame[] = [];
  p.forEach((a, i) => { const c = p[(i + 1) % p.length], l = hypot(c[0] - a[0], c[1] - a[1]), u: V2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; let n: V2 = [-u[1], u[0]]; if (n[0] * ((a[0] + c[0]) / 2 - cx) + n[1] * ((a[1] + c[1]) / 2 - cz) < 0) n = [u[1], -u[0]]; const f: Frame = { o: a, u, n }; fr.push(f); const h = holes[i] ?? []; face(k.stone, f, 0, l, y0, y1, h, h.length ? depth : 0, undefined, SC);
    h.forEach((q) => panel(k.stone, f, q.c - q.w / 2, q.c + q.w / 2, q.y0 ?? y0, (q.y0 ?? y0) + q.h, -depth)); });
  const t = k.plain.tint; k.plain.tint = roof; k.plain.flat(p, y1, SC); k.plain.tint = t; return fr;
}
/** Silme: kütlenin üst kenarında dışa taşan iki kademe */
function cornice(b: Buf, p: V2[], y: number, e = 0.14, h = 0.26) { p.forEach((a, i) => { const c = p[(i + 1) % p.length], l = hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l; b.box((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, y - h, h * 0.55, l / 2 + e * 0.5, e * 0.5, ux, uz, SC, true); b.box((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, y - h * 0.45, h * 0.45, l / 2 + e, e, ux, uz, SC, true); }); }
/** Düz kenarlı gövde (sekizgen kasnak, çokgen minare) */
function prism(b: Buf, x: number, z: number, n: number, r0: number, r1: number, y0: number, y1: number, rot = 0, s = SC) { for (let i = 0; i < n; i++) { const a = rot + (i / n) * 2 * PI, c = rot + ((i + 1) / n) * 2 * PI, m = (a + c) / 2, w = (2 * r0 * sin(PI / n)) / s, u = (i * w * s) / s, ny = (r0 - r1) / Math.max(0.01, y1 - y0), P = (t: number, r: number, y: number): P3 => [x + sin(t) * r, y, z + cos(t) * r]; b.quad(P(a, r0, y0), P(c, r0, y0), P(c, r1, y1), P(a, r1, y1), [sin(m), ny, cos(m)], [u, y0 / s, u + w, y0 / s, u + w, y1 / s, u, y1 / s]); } }
const column = (b: Buf, x: number, z: number, y0: number, h: number, r = 0.155) => { b.box(x, z, y0, 0.14, r * 1.75, r * 1.75, 1, 0, SC); b.lathe(x, z, [[r * 1.65, y0 + 0.14], [r * 1.7, y0 + 0.2], [r * 1.3, y0 + 0.27], [r * 1.35, y0 + 0.33], [r, y0 + 0.4], [r * 0.9, y0 + h - 0.42], [r * 1.12, y0 + h - 0.39], [r * 0.95, y0 + h - 0.34], [r * 1.25, y0 + h - 0.24], [r * 1.75, y0 + h - 0.12]], 14, SC); b.box(x, z, y0 + h - 0.12, 0.12, r * 1.9, r * 1.9, 1, 0, SC, true); };
/** Pirinç/demir alem */
const alem = (k: Kit, x: number, z: number, y: number, s = 1) => k.metal.lathe(x, z, [[0.05 * s, y], [0.04 * s, y + 0.3 * s], [0.13 * s, y + 0.4 * s], [0.13 * s, y + 0.5 * s], [0.035 * s, y + 0.6 * s], [0.09 * s, y + 0.72 * s], [0.03 * s, y + 0.84 * s], [0.02 * s, y + 1.05 * s], [0.0001, y + 1.3 * s]], 8, SC);
const domeProf = (r: number, h: number, y: number): [number, number][] => Array.from({ length: 10 }, (_, i) => { const t = (i / 9) * (PI / 2), q = cos(t); return [i === 9 ? 0.0001 : r * Math.pow(q, 0.92), y + h * Math.pow(sin(t), 1.06)] as [number, number]; });
/** Demir parmaklıklı pencere; pervaz ve denizlik */
function grille(k: Kit, f: Frame, c: number, y0: number, w: number, h: number, d: number) { panel(k.win, f, c - w / 2, c + w / 2, y0, y0 + h, d, [0, 0, 1, 0, 1, 1, 0, 1]); bar(k.plain, f, c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.1, y0, d - 0.02, 0.07); bar(k.plain, f, c - w / 2 - 0.08, c + w / 2 + 0.08, y0 + h, y0 + h + 0.12, d - 0.02, d + 0.07); }
/** Kutu gövdelerdeki pencere: dışa taşan söve, lento ve denizlik */
function framed(k: Kit, f: Frame, c: number, y0: number, w: number, h: number) { panel(k.win, f, c - w / 2, c + w / 2, y0, y0 + h, 0.02, [0, 0, 1, 0, 1, 1, 0, 1]); for (const e of [-1, 1]) bar(k.plain, f, c + e * (w / 2 + 0.08) - 0.08, c + e * (w / 2 + 0.08) + 0.08, y0, y0 + h, 0, 0.13); bar(k.plain, f, c - w / 2 - 0.22, c + w / 2 + 0.22, y0 + h, y0 + h + 0.2, 0, 0.15); bar(k.plain, f, c - w / 2 - 0.22, c + w / 2 + 0.22, y0 - 0.12, y0, 0, 0.19); }
const door = (k: Kit, f: Frame, c: number, y0: number, w: number, h: number, d: number) => panel(k.door, f, c - w / 2, c + w / 2, y0, y0 + h, d, [0, 0, 1, 0, 1, 1, 0, 1]);

/* ---------- dalgalı tepelik (kıyı revaklarının üstündeki kaş biçimli dişler) ---------- */
const CREST: V2[] = [[0.62, 0], [0.63, 0.12], [0.61, 0.21], [0.55, 0.28], [0.45, 0.31], [0.42, 0.31], [0.42, 0.38], [0.39, 0.48], [0.31, 0.56], [0.2, 0.61], [0.12, 0.65], [0.06, 0.72], [0, 0.8]];
function crest(b: Buf, f: Frame, c: number, y: number, w: number, th: number, off: number, hs = 1) {
  const k = w / 1.48, L = [...CREST.map(([x, h]): V2 => [-x * k, h * hs]), ...CREST.slice(0, -1).reverse().map(([x, h]): V2 => [x * k, h * hs])], n: P3 = [f.n[0], 0, f.n[1]], m: P3 = [-f.n[0], 0, -f.n[1]];
  for (const [d, q] of [[off, n], [off - th, m]] as [number, P3][]) for (let i = 1; i < L.length; i++) b.quad(pt(f, c + L[i - 1][0], y, d), pt(f, c + L[i][0], y, d), pt(f, c + L[i][0], y + L[i][1], d), pt(f, c + L[i - 1][0], y + L[i - 1][1], d), q, [L[i - 1][0] / SC, 0, L[i][0] / SC, 0, L[i][0] / SC, L[i][1] / SC, L[i - 1][0] / SC, L[i - 1][1] / SC]);
  for (let i = 1; i < L.length; i++) { const dx = L[i][0] - L[i - 1][0], dy = L[i][1] - L[i - 1][1]; b.quad(pt(f, c + L[i - 1][0], y + L[i - 1][1], off), pt(f, c + L[i][0], y + L[i][1], off), pt(f, c + L[i][0], y + L[i][1], off - th), pt(f, c + L[i - 1][0], y + L[i - 1][1], off - th), [-dy * f.u[0], dx + 0.01, -dy * f.u[1]], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); }
  // tepeye bitişik tek parça tomurcuk
  if (hs < 1) return; const p = pt(f, c, 0, off - th / 2); b.lathe(p[0], p[2], [[0.045, y + 0.74], [0.05, y + 0.8], [0.1, y + 0.87], [0.085, y + 0.93], [0.04, y + 0.97], [0.055, y + 1.01], [0.0001, y + 1.09]], 8, SC);
}
/** Sütunlu kıyı revağı: yuvarlak kemerler, gergi demirleri, dalgalı tepelik */
function lakeArcade(k: Kit, f: Frame, s0: number, s1: number, n: number, pier: number, y: number) {
  const bay = (s1 - s0) / n, w = bay - 0.34, sp = y + 2.44, top = y + 4.2, th = 0.46, holes: Hole[] = Array.from({ length: n }, (_, i) => ({ c: s0 + (i + 0.5) * bay, w: w - (pier ? 0.02 : 0), y0: sp, h: w / 2, kind: 'yuvarlak' as Arch }));
  k.tint(C0); wall(k.stone, f, s0, s1, sp, top, holes, th); k.tint(CREAM);
  holes.forEach((h) => { archFrame(k.plain, f, h, sp, 0.16, 0.05, SC); archFrame(k.plain, flip(f, th), h, sp, 0.16, 0.05, SC); });
  for (const g of [f, flip(f, th)]) bar(k.plain, g, s0, s1, top - 0.12, top, -0.01, 0.07);
  for (let i = 0; i <= n; i++) { const p = pt(f, s0 + i * bay, 0, -th / 2); if (i === 0 || i === n || (pier && i % pier === 0)) { k.stone.tint = C0; const end = i === 0 ? 1 : i === n ? -1 : 0, e = end ? 0.17 : 0.42, q = pt(f, s0 + i * bay + end * e, 0, -th / 2); k.stone.box(q[0], q[2], y, sp - y + 0.01, e, th / 2, f.u[0], f.u[1], SC); k.plain.tint = PALE; k.plain.box(q[0], q[2], sp - 0.16, 0.16, e + (end ? 0 : 0.05), th / 2 + 0.05, f.u[0], f.u[1], SC, true); } else { k.plain.tint = PALE; column(k.plain, p[0], p[2], y, sp - y); } }
  // dişler duvarın iki ucu arasına eşit dağılır; uçtan taşmaz
  k.plain.tint = CREAM; const N = 2 * n + 1, cw = (s1 - s0) / N; for (let i = 0; i < N; i++) crest(k.plain, f, s0 + (i + 0.5) * cw, top, cw, th, 0);
  // kilit taşından sarkan yaprak süs
  k.plain.tint = PALE; const R = (bay - 0.34) / 2, leaf: V2[] = [[0, -0.2], [0.09, -0.12], [0.17, -0.13], [0.16, -0.03], [0.24, 0.04], [0.13, 0.1], [0, 0.14]];
  for (const h of holes) for (const g of [f, flip(f, th)]) for (const e of [-1, 1]) for (let i = 1; i < leaf.length; i++) { const L = (q: V2) => pt(g, h.c + e * q[0], sp + R + 0.02 + q[1], 0.085), n: P3 = [g.n[0], 0, g.n[1]], o = pt(g, h.c, sp + R, 0.12); k.plain.quad(o, L(leaf[i - 1]), L(leaf[i]), o, n, [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); }
  bar(k.metal, f, s0, s1, sp + 0.02, sp + 0.06, -th / 2 - 0.02, -th / 2 + 0.02);
}

/* ===================== Rızvaniye Camii ===================== */
const SF: Frame = { o: at(0, FT), u: SHORE.u, n: SHORE.n }, LEDGE = -0.15;
const SOFT: P3 = [0.52, 0.42, 0.34], TOP = 8.3, DOMES = [97.32, 102.45, 107.58];
function mosque(k: Kit) {
  const [m0, m1] = ROW.mosque, H = HALL, P = (s: number, t: number) => at(s, t), y0 = WATER_Y - 1;
  // göle bakan cephe: ikişer ikişer uzun kemerli nişler, altta pencere; üstte küçük pencereler
  const up = [97.3, 102.2, 107.1], low = [96.6, 98.7, 106.2, 108.3], holes: Hole[] = [...low.map((c): Hole => ({ c, w: 1.02, y0: 1.95, h: 4.1, kind: 'sivri' })), ...up.map((c): Hole => ({ c, w: 0.66, y0: 6.3, h: 0.92, kind: 'düz' })), { c: 100, w: 0.3, y0: 5.95, h: 0.32, kind: 'düz' }];
  // face() yan yana delik bekler: alt ve üst sıra ayrı bantlarda çizilir
  k.tint(C0); face(k.stone, SF, m0, m1, y0, 6.18, holes.slice(0, 4), 0.26, undefined, SC); face(k.stone, SF, m0, m1, 6.18, TOP, holes.slice(4, 7).map((h) => ({ ...h })), 0.24, undefined, SC);
  low.forEach((c) => { panel(k.stone, SF, c - 0.51, c + 0.51, 1.95, 6.1, -0.26); grille(k, SF, c, 2.0, 0.86, 1.72, -0.2); archFrame(k.plain, SF, { c, w: 1.02, y0: 1.95, h: 4.1, kind: 'sivri' }, 1.95, 0.09, 0.035, SC); });
  up.forEach((c) => panel(k.dark, SF, c - 0.33, c + 0.33, 6.3, 7.22, -0.24));
  // yan ve arka duvarlar
  const E: Frame = { o: P(m1, FT), u: [-SHORE.n[0], -SHORE.n[1]], n: SHORE.u }, W: Frame = { o: P(m0, FT), u: [-SHORE.n[0], -SHORE.n[1]], n: [-SHORE.u[0], -SHORE.u[1]] }, tb = H.t0 - H.wall, dl = FT - tb;
  for (const f of [E, W]) { face(k.stone, f, 0, dl, y0, 6.18, [{ c: 3.6, w: 1.02, y0: 2, h: 2, kind: 'düz' }], 0.24, undefined, SC); face(k.stone, f, 0, dl, 6.18, TOP, [{ c: 3.6, w: 0.66, y0: 6.35, h: 0.9, kind: 'düz' }], 0.24, undefined, SC); grille(k, f, 3.6, 2.05, 0.9, 1.75, -0.2); panel(k.dark, f, 3.27, 3.93, 6.35, 7.25, -0.24); }
  const N: Frame = { o: P(0, tb), u: SHORE.u, n: [-SHORE.n[0], -SHORE.n[1]] }, dh: Hole = { c: H.doorS, w: H.doorHw * 2, y0: COURT, h: 2.55, kind: 'sivri' };
  face(k.stone, N, m0, m1, 0.4, TOP, [{ c: 98.4, w: 1, y0: 2.1, h: 1.8, kind: 'düz' }, dh, { c: 105.7, w: 1, y0: 2.1, h: 1.8, kind: 'düz' }], H.wall, undefined, SC); for (const c of [98.4, 105.7]) grille(k, N, c, 2.15, 0.96, 1.7, -0.2);
  // kuzey kapısı: iki renkli taş örgü ve açık duran ahşap kanatlar
  for (let i = 0; i < 9; i++) { k.plain.tint = i % 2 ? SOFT : PALE; for (const e of [-1, 1]) bar(k.plain, N, H.doorS + e * (H.doorHw + 0.18) - 0.175, H.doorS + e * (H.doorHw + 0.18) + 0.175, COURT + i * 0.2, COURT + (i + 1) * 0.2, 0, 0.1); }
  k.tint(PALE); archFrame(k.plain, N, { ...dh, w: dh.w + 0.02 }, COURT, 0.34, 0.08, SC);
  for (const e of [-1, 1]) { const p = pt(N, H.doorS + e * (H.doorHw - 0.04), 0, -H.wall - 0.34); k.door.box(p[0], p[2], COURT, 2.1, 0.03, 0.36, SHORE.u[0], SHORE.u[1], 2.1); }
  // çatı, silme, kubbeler
  const body: V2[] = [P(m0, FT), P(m1, FT), P(m1, tb), P(m0, tb)]; k.plain.tint = ASH; k.plain.flat(body, TOP, SC); k.tint(CREAM); cornice(k.plain, body, TOP + 0.06, 0.18, 0.34);
  DOMES.forEach((s, i) => { const [x, z] = P(s, (FT + tb) / 2), r = 2.5, rot = Math.atan2(SHORE.n[0], SHORE.n[1]) + PI / 8; k.stone.tint = C0; prism(k.stone, x, z, 8, r * 1.02, r * 1.02, TOP, TOP + 0.62 + (i === 1 ? 0.08 : 0), rot); k.plain.tint = CREAM; prism(k.plain, x, z, 8, r * 1.07, r * 1.07, TOP + 0.6, TOP + 0.74, rot); k.plain.tint = ASH; k.plain.lathe(x, z, [[r * 1.07, TOP + 0.74], [r, TOP + 0.8]], 24, SC); k.stone.tint = [0.8, 0.72, 0.64]; k.stone.lathe(x, z, domeProf(r, 2.55, TOP + 0.76), 28, SC); alem(k, x, z, TOP + 3.26); });
  // son cemaat yeri: revak, üstünde üç küçük kubbe
  const tp = H.porch, PF: Frame = { o: P(0, tp), u: SHORE.u, n: [-SHORE.n[0], -SHORE.n[1]] }, sup = [m0 + 0.6, 96.7, 100.5, 104.4, MINARET.s - 1.6], spr = COURT + 2.35, pt1 = COURT + 4.55, ph: Hole[] = sup.slice(1).map((b, i) => { const a = sup[i], w = b - a - 0.34; return { c: (a + b) / 2, w, y0: spr, h: min(1.62, w * 0.55), kind: w > 2 ? 'sivri' : 'yuvarlak' } as Hole; });
  ph[0].h = ph[0].w / 2; k.tint(C0); wall(k.stone, PF, m0, MINARET.s - 1.5, spr, pt1, ph, 0.5); wall(k.stone, PF, m0, m0 + 0.62, COURT - 0.6, spr, [], 0.5); k.tint(CREAM); ph.forEach((h) => archFrame(k.plain, PF, h, spr, 0.14, 0.05, SC));
  MOSQUE_COLS.forEach(([x, z]) => { k.plain.tint = PALE; column(k.plain, x, z, COURT, spr - COURT, 0.18); }); bar(k.metal, PF, m0, MINARET.s - 1.5, spr + 0.02, spr + 0.06, -0.27, -0.23);
  const ws: Frame = { o: P(m0, tb), u: [-SHORE.n[0], -SHORE.n[1]], n: [-SHORE.u[0], -SHORE.u[1]] }; k.tint(C0); wall(k.stone, ws, 0, tb - tp, COURT - 0.6, pt1, [], 0.6);
  const pr: V2[] = [P(m0, tb), P(MINARET.s - 1.5, tb), P(MINARET.s - 1.5, tp), P(m0, tp)]; k.plain.tint = ASH; k.plain.flat(pr, pt1, SC); k.inner.tint = [0.92, 0.85, 0.72]; k.inner.flat(pr, pt1 - 0.12, SC, true); k.tint(CREAM); cornice(k.plain, pr, pt1 + 0.04, 0.14, 0.26); bar(k.plain, N, m0, MINARET.s - 1.5, pt1 - 0.4, pt1 - 0.12, 0, 0.16);
  [98.6, 102.45, 105.6].forEach((s) => { const [x, z] = P(s, (tb + tp) / 2 - 0.1), r = s === 105.6 ? 1.25 : 1.5; k.stone.tint = [0.76, 0.73, 0.68]; prism(k.stone, x, z, 8, r * 1.08, r * 1.08, pt1, pt1 + 0.35, 0.4); k.stone.lathe(x, z, domeProf(r, r * 0.95, pt1 + 0.35), 20, SC); alem(k, x, z, pt1 + 0.35 + r * 0.94, 0.6); });
  minaret(k); hall(k);
}
function minaret(k: Kit) {
  const [x, z] = at(MINARET.s, MINARET.t), u = SHORE.u, rot = Math.atan2(SHORE.n[0], SHORE.n[1]), n = 12, D = 2.1; k.tint(C0);
  // kare kaide caminin saçağına kadar yükselir
  const y1 = 7.35, y2 = 9.5, hb = 1.66, rs = 1.24; k.stone.box(x, z, 0.4, y1 - 0.4, hb, hb, u[0], u[1], SC);
  // kareden çokgene kavisli (omuzlu) geçiş; altında ince silme
  const sq = (a: number) => hb / max(Math.abs(cos(a - rot)), Math.abs(sin(a - rot))), M = 48, J = 7;
  const ring = (i: number, j: number): P3 => { const a = rot + (i / M) * 2 * PI, t = j / J, e = Math.sqrt(1 - t * t * 0.985), q = rs + (sq(a) - rs) * e; return [x + sin(a) * q, y1 + (y2 - y1) * t, z + cos(a) * q]; };
  for (let i = 0; i < M; i++) for (let j = 0; j < J; j++) { const a = rot + ((i + 0.5) / M) * 2 * PI, A = ring(i, j), B = ring(i + 1, j), C = ring(i + 1, j + 1), E = ring(i, j + 1); k.stone.quad(A, B, C, E, [sin(a), 0.12 + (j / J) * 0.8, cos(a)], [(i * 0.23) / SC, A[1] / SC, ((i + 1) * 0.23) / SC, A[1] / SC, ((i + 1) * 0.23) / SC, C[1] / SC, (i * 0.23) / SC, C[1] / SC]); }
  k.plain.tint = CREAM; k.plain.box(x, z, y1 - 0.2, 0.09, hb + 0.05, hb + 0.05, u[0], u[1], SC, true); k.plain.box(x, z, y1 - 0.11, 0.11, hb + 0.1, hb + 0.1, u[0], u[1], SC, true);
  k.plain.tint = CREAM; k.plain.lathe(x, z, [[1.24, y2 - 0.06], [1.38, y2 + 0.03], [1.38, y2 + 0.16], [1.22, y2 + 0.26]], n * 2, SC);
  const r0 = rot + PI / n; prism(k.stone, x, z, n, 1.21, 1.06, y2 + 0.2, 18.5 + D, r0); k.plain.lathe(x, z, [[1.07, 18.3 + D], [1.16, 18.4 + D], [1.16, 18.55 + D], [1.07, 18.65 + D]], 24, SC); prism(k.stone, x, z, n, 1.06, 1.05, 18.6 + D, 19.4 + D, r0);
  // mukarnaslı şerefe altı: kademe kademe taşan küçük konsollar
  for (let j = 0; j < 4; j++) { const y = 19.3 + D + j * 0.34, r = 1.12 + j * 0.19, m = 18; k.plain.tint = j % 2 ? CREAM : PALE; k.plain.lathe(x, z, [[r - 0.08, y], [r, y + 0.2], [r + 0.02, y + 0.34]], 24, SC); for (let i = 0; i < m; i++) { const a = ((i + (j % 2) * 0.5) / m) * 2 * PI; k.plain.box(x + sin(a) * (r + 0.05), z + cos(a) * (r + 0.05), y + 0.08, 0.26, 0.09, 0.08, cos(a), -sin(a), SC, true); } }
  k.plain.tint = CREAM; k.plain.lathe(x, z, [[1.72, 20.66 + D], [2.0, 20.72 + D], [2.0, 20.86 + D], [0.9, 20.87 + D]], 24, SC);
  for (let i = 0; i < 16; i++) { const a = rot + (i / 16) * 2 * PI, b = rot + ((i + 1) / 16) * 2 * PI, r = 1.93, m = (a + b) / 2, A: V2 = [x + sin(a) * r, z + cos(a) * r], B: V2 = [x + sin(b) * r, z + cos(b) * r], lo = 20.86 + D, hi = 21.78 + D; for (const s of [1, -1]) k.lattice.quad([A[0], lo, A[1]], [B[0], lo, B[1]], [B[0], hi, B[1]], [A[0], hi, A[1]], [sin(m) * s, 0, cos(m) * s], [0, 0, 0.8, 0, 0.8, 1, 0, 1]); }
  k.plain.lathe(x, z, [[1.86, 21.74 + D], [2.02, 21.76 + D], [2.02, 21.9 + D], [1.86, 21.92 + D], [1.84, 21.74 + D]], 16, SC);
  prism(k.stone, x, z, n, 0.86, 0.82, 20.86 + D, 25.2 + D, r0); k.plain.lathe(x, z, [[0.82, 25.05 + D], [1.0, 25.25 + D], [1.0, 25.42 + D], [0.86, 25.5 + D], [0.42, 27.0 + D], [0.09, 28.1 + D], [0.0001, 28.15 + D]], 20, SC); alem(k, x, z, 28 + D, 1.05);
  for (const [y, a] of [[12.2, 0], [16.2, 0], [19, PI / 2], [14, -PI / 2], [26.3, 0]]) { const r = y > 22 ? 0.86 : 1.17, q = rot + a; k.dark.box(x + sin(q) * r, z + cos(q) * r, y, 0.62, 0.09, 0.04, cos(q), -sin(q), SC); }
}
/** İç mekân: üç kubbeli dikdörtgen harim, iki renkli mihrap, turkuaz halı */
function hall(k: Kit) {
  const H = HALL, y0 = COURT + 0.02, yc = 7.9, S0 = H.s0, S1 = H.s1, D = H.t1 - H.t0, mid = (H.t0 + H.t1) / 2; k.inner.tint = [0.9, 0.85, 0.76];
  const q: V2[] = [at(S0, H.t0), at(S1, H.t0), at(S1, H.t1), at(S0, H.t1)]; k.carpet.quad([q[0][0], y0, q[0][1]], [q[1][0], y0, q[1][1]], [q[2][0], y0, q[2][1]], [q[3][0], y0, q[3][1]], [0, 1, 0], [0, 0, (S1 - S0) / 2.4, 0, (S1 - S0) / 2.4, D / 2.4, 0, D / 2.4]);
  const south: Frame = { o: at(0, H.t1), u: SHORE.u, n: [-SHORE.n[0], -SHORE.n[1]] }, north: Frame = { o: at(0, H.t0), u: SHORE.u, n: SHORE.n }, east: Frame = { o: at(S1, H.t1), u: [-SHORE.n[0], -SHORE.n[1]], n: [-SHORE.u[0], -SHORE.u[1]] }, west: Frame = { o: at(S0, H.t1), u: [-SHORE.n[0], -SHORE.n[1]], n: SHORE.u };
  const wins = [96.9, 98.9, 106, 108]; face(k.inner, south, S0, S1, y0, yc, [...wins.map((c): Hole => ({ c, w: 1.02, y0: 1.9, h: 2.5, kind: 'yuvarlak' })), { c: H.doorS, w: 1.25, y0, h: 3.5, kind: 'düz' }], 0.4, undefined, SC); wins.forEach((c) => { panel(k.inner, south, c - 0.51, c + 0.51, 1.9, 4.42, -0.4); panel(k.light, south, c - 0.42, c + 0.42, 2.0, 3.6, -0.36); bars(k, south, c, 2.0, 0.84, 1.6, -0.34); });
  face(k.inner, north, S0, S1, y0, yc, [{ c: 98.4, w: 1.2, y0: 1.9, h: 2.3, kind: 'yuvarlak' }, { c: H.doorS, w: H.doorHw * 2, h: 2.55 - 0.02, kind: 'sivri' }, { c: 105.7, w: 1.2, y0: 1.9, h: 2.3, kind: 'yuvarlak' }], 0.35, undefined, SC); for (const c of [98.4, 105.7]) { panel(k.inner, north, c - 0.6, c + 0.6, 1.9, 4.2, -0.35); panel(k.light, north, c - 0.45, c + 0.45, 2.05, 3.6, -0.32); bars(k, north, c, 2.05, 0.9, 1.55, -0.3); }
  for (const f of [east, west]) { face(k.inner, f, 0, D, y0, yc, [{ c: D / 2, w: 1.1, y0: 1.9, h: 2.4, kind: 'yuvarlak' }], 0.35, undefined, SC); panel(k.inner, f, D / 2 - 0.55, D / 2 + 0.55, 1.9, 4.3, -0.35); panel(k.light, f, D / 2 - 0.42, D / 2 + 0.42, 2.0, 3.6, -0.32); bars(k, f, D / 2, 2.0, 0.84, 1.6, -0.3); }
  // kubbeleri ayıran askı kemerleri ve kubbe içleri
  const bay = (S1 - S0) / 3; for (const j of [1, 2]) { const s = S0 + j * bay, f: Frame = { o: at(s + 0.4, H.t1), u: [-SHORE.n[0], -SHORE.n[1]], n: SHORE.u }, h: Hole = { c: D / 2, w: D - 0.7, y0: y0, h: 5.5, kind: 'sivri' }; wall(k.inner, f, 0, D, y0, yc, [h], 0.8); }
  for (let j = 0; j < 3; j++) { const s = S0 + (j + 0.5) * bay, [x, z] = at(s, mid), r = 2.0, hu = bay / 2, hv = D / 2, ko = Math.atan2(hv, hu), AN = [...Array.from({ length: 24 }, (_, i) => (i / 24) * 2 * PI), ko, PI - ko, PI + ko, 2 * PI - ko].sort((p, q) => p - q), N = AN.length;   // tavan: ortası daire açık levha
    for (let i = 0; i < N; i++) { const a = AN[i], b = i + 1 < N ? AN[i + 1] : 2 * PI, R = (t: number): P3 => { const p = at(s + cos(t) * r, mid + sin(t) * r); return [p[0], yc, p[1]]; }, Q = (t: number): P3 => { const m = min(hu / Math.abs(cos(t) || 1e-6), hv / Math.abs(sin(t) || 1e-6)), p = at(s + cos(t) * m, mid + sin(t) * m); return [p[0], yc, p[1]]; }; k.inner.quad(R(a), R(b), Q(b), Q(a), [0, -1, 0], [0, 0, 0.2, 0, 0.2, 0.2, 0, 0.2]); }
    k.plain.tint = PALE; k.plain.lathe(x, z, [[r - 0.12, yc + 0.32], [r - 0.12, yc + 0.06], [r + 0.02, yc - 0.06]], 28, SC); const prof = domeProf(r, 1.95, yc); k.inner.lathe(x, z, prof, 28, SC);
    k.inner.tint = [0.9, 0.85, 0.76]; }
  // mihrap: sütunçeler, mukarnas ve zikzak iki renkli taş
  const c = H.doorS, mw = 1.25, B: P3 = [0.13, 0.12, 0.12], Wt: P3 = [0.92, 0.89, 0.82];
  k.plain.tint = PALE; panel(k.plain, south, c - mw / 2, c + mw / 2, y0, y0 + 3.5, -0.42);   // nişin arkası kapalı
  for (let i = 0; i < 12; i++) { const y = y0 + i * (3.74 / 12); for (const e of [-1, 1]) { k.plain.tint = i % 2 ? B : Wt; const a = c + e * (mw / 2 + 0.2), b = c + e * (mw / 2 + 1.0); bar(k.plain, south, min(a, b), max(a, b), y + 0.006, y + 3.74 / 12 - 0.006, 0, 0.09); } }
  for (let j = 0; j < 8; j++) { k.plain.tint = j % 2 ? B : Wt; bar(k.plain, south, c - 1.5 + j * 0.375, c - 1.5 + (j + 1) * 0.375, y0 + 3.74, y0 + 3.98, 0, 0.13); }
  k.plain.tint = Wt; for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i / 10) * PI, b = -PI / 2 + ((i + 1) / 10) * PI, r = mw / 2, F = (t: number, y: number): P3 => pt(south, c + sin(t) * r, y, 0.1 - cos(t) * 0.5); for (let j = -1; j < 14; j++) { k.plain.tint = j % 2 ? B : Wt; const Y = (v: number) => min(y0 + 2.43, max(y0, v)), y = y0 + j * 0.18, ya = y + (i % 2) * 0.17, yb = y + ((i + 1) % 2) * 0.17; if (min(ya, yb) >= y0 + 2.43 || max(ya, yb) + 0.18 <= y0) continue; k.plain.quad(F(a, Y(ya)), F(b, Y(yb)), F(b, Y(yb + 0.18)), F(a, Y(ya + 0.18)), [-sin((a + b) / 2) * SHORE.u[0] + south.n[0], 0, -sin((a + b) / 2) * SHORE.u[1] + south.n[1]], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); } }
  for (let j = 0; j < 5; j++) { k.plain.tint = j % 2 ? Wt : PALE; const y = y0 + 2.43 + j * 0.2, w = mw / 2 - j * 0.115; for (let i = -3; i <= 3; i++) { const a = c + (i / 3.5) * w; bar(k.plain, south, a - 0.075, a + 0.075, y, y + 0.17, -0.3 + j * 0.05, 0.02 + j * 0.02); } bar(k.plain, south, c - mw / 2 - 0.02, c - w, y, y + 0.2, -0.3, 0.1); bar(k.plain, south, c + w, c + mw / 2 + 0.02, y, y + 0.2, -0.3, 0.1); } bar(k.plain, south, c - mw / 2, c + mw / 2, y0 + 3.43, y0 + 3.76, -0.3, 0.1);
  for (const e of [-1, 1]) { const p = pt(south, c + e * (mw / 2 + 0.1), 0, 0.16); k.plain.tint = [0.8, 0.76, 0.68]; column(k.plain, p[0], p[2], y0, 2.5, 0.085); }
  // müezzin mahfili (mihrabın batısı) ve ahşap minber
  k.plain.tint = [0.88, 0.85, 0.79]; const mah = [99.9, 101.2]; bar(k.plain, south, mah[0], mah[1], y0 + 2.2, y0 + 2.36, 0, 1.15); for (const s of mah) { const p = pt(south, s + (s === mah[0] ? 0.1 : -0.1), 0, 1.02); column(k.plain, p[0], p[2], y0, 2.2, 0.075); } for (let i = 0; i <= 6; i++) bar(k.plain, south, mah[0] + (i / 6) * 1.24, mah[0] + (i / 6) * 1.24 + 0.06, y0 + 2.36, y0 + 2.95, 1.05, 1.12); bar(k.plain, south, mah[0], mah[1], y0 + 2.95, y0 + 3.03, 1.03, 1.15);
  const mb = 104.95; for (let i = 0; i < 9; i++) bar(k.wood, south, mb - 0.4, mb + 0.4, y0, y0 + 2.2 - i * 0.24, 0.05 + i * 0.27, 0.32 + i * 0.27); for (const e of [-0.44, 0.4]) { for (let i = 0; i < 9; i++) bar(k.wood, south, mb + e, mb + e + 0.05, y0 + 2.2 - i * 0.24, y0 + 2.95 - i * 0.24, 0.05 + i * 0.27, 0.32 + i * 0.27); bar(k.wood, south, mb + e, mb + e + 0.05, y0 + 2.2, y0 + 4.2, 0.05, 0.13); bar(k.wood, south, mb + e, mb + e + 0.05, y0 + 2.2, y0 + 4.2, 0.72, 0.8); } bar(k.wood, south, mb - 0.5, mb + 0.5, y0 + 4.2, y0 + 4.32, 0, 0.88); const mp = pt(south, mb, 0, 0.44); k.wood.lathe(mp[0], mp[2], [[0.5, y0 + 4.32], [0.2, y0 + 5], [0.0001, y0 + 5.7]], 8, SC);
  // avize halkaları
  for (const s of DOMES) { const [x, z] = at(s, mid); k.metal.lathe(x, z, [[0.012, 4.2], [0.012, yc + 1.8]], 5, SC); k.metal.lathe(x, z, [[0.62, 4.1], [0.66, 4.14], [0.62, 4.18], [0.58, 4.14], [0.62, 4.1]], 20, SC); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; k.light.lathe(x + sin(a) * 0.62, z + cos(a) * 0.62, [[0.0001, 4.16], [0.055, 4.23], [0.0001, 4.33]], 6, SC); k.metal.box(x + sin(a) * 0.31, z + cos(a) * 0.31, 4.13, 0.02, 0.31, 0.01, sin(a), cos(a), SC, true); } }
}
const bars = (k: Kit, f: Frame, c: number, y: number, w: number, h: number, d: number) => { for (let i = 0; i <= 5; i++) bar(k.metal, f, c - w / 2 + (i / 5) * w - 0.012, c - w / 2 + (i / 5) * w + 0.012, y, y + h, d, d + 0.024); for (let j = 1; j < 7; j++) bar(k.metal, f, c - w / 2, c + w / 2, y + (j / 7) * h - 0.012, y + (j / 7) * h + 0.012, d, d + 0.024); };

/* ===================== kıyı dizisi: odalar, revaklar, eğik taş basamak ===================== */
function shoreRow(k: Kit) {
  const y0 = WATER_Y - 1.2, [w0] = ROW.west;
  // revakların altındaki kıyı duvarı; iki yerde suya inen basamak
  const steps = [83.6, 115.6]; k.tint(C0); for (const [a, b] of [[w0 - 1, ROW.west[1]], [ROW.arcW[0], steps[0] - 1], [steps[0] + 1, ROW.arcW[1]], [ROW.arcE[0], steps[1] - 1], [steps[1] + 1, ROW.arcE[1]]]) face(k.stone, SF, a, b, y0, COURT, [], 0, undefined, SC);   // odaların ve caminin kendi duvarı suya iner
  for (const s of steps) { for (let i = 0; i < 6; i++) { k.plain.tint = PALE; bar(k.plain, SF, s - 1, s + 1, LEDGE - 0.4, COURT - i * 0.21, -1.8 + i * 0.3, -1.5 + i * 0.3); } for (const e of [-1, 1]) { k.plain.tint = CREAM; bar(k.plain, SF, s + e * 1.0 - 0.13, s + e * 1.0 + 0.13, LEDGE - 0.4, COURT, -1.8, 0.12); } }
  k.paving.tint = PALE; k.paving.quad(pt(SF, w0 - 1, COURT, 0), pt(SF, ROW.room[0], COURT, 0), pt(SF, ROW.room[0], COURT, -0.6), pt(SF, w0 - 1, COURT, -0.6), [0, 1, 0], [0, 0, 19, 0, 19, 0.2, 0, 0.2]);
  // eğik basamak (suya doğru), camide ve odalarda da sürer
  const L0 = w0 - 1, L1 = 133.8, n = 48; for (let i = 0; i < n; i++) { const s0 = L0 + ((L1 - L0) * i) / n, s1 = L0 + ((L1 - L0) * (i + 1)) / n, v = 0.92 + ((i * 37) % 11) * 0.012; k.plain.tint = [PALE[0] * v, PALE[1] * v, PALE[2] * v]; k.plain.quad(pt(SF, s0, LEDGE, 0), pt(SF, s1, LEDGE, 0), pt(SF, s1, -0.36, 0.95), pt(SF, s0, -0.36, 0.95), [SHORE.n[0] * 0.2, 1, SHORE.n[1] * 0.2], [0, 0, 1, 0, 1, 1, 0, 1]); k.plain.quad(pt(SF, s0, -0.36, 0.95), pt(SF, s1, -0.36, 0.95), pt(SF, s1, y0, 1.05), pt(SF, s0, y0, 1.05), [SHORE.n[0], 0, SHORE.n[1]], [0, 0, 1, 0, 1, 1, 0, 1]); }
  for (const r of ARCADES) lakeArcade(k, SF, r.s0, r.s1, r.n, r.pier, COURT);
  // batıdaki oda (5 nişli pencere) ve doğudaki oda (7 pencere)
  const room = (r: V2, tN: number, count: number, tS = FT, top = 6.15) => { const p: V2[] = [at(r[0], tS), at(r[1], tS), at(r[1], tN), at(r[0], tN)], L = r[1] - r[0], g = L / count, hs = Array.from({ length: count }, (_, i): Hole => ({ c: (i + 0.5) * g, w: min(0.92, g * 0.5), y0: 1.7, h: 2.75, kind: 'sivri' })); k.tint(C0); const f = mass(k, p, y0, top, [hs, undefined, undefined, undefined]); k.tint(CREAM);
    hs.forEach((h) => { grille(k, f[0], h.c, 1.76, h.w - 0.12, 1.45, -0.19); archFrame(k.plain, f[0], h, 1.7, 0.1, 0.05, SC); crownlet(k, f[0], h.c, 1.7 + h.h + 0.02); }); cornice(k.plain, p, top + 0.05, 0.15, 0.3);
    for (let i = 1; i < count; i += 2) bar(k.plain, f[0], i * g - 0.07, i * g + 0.07, top - 0.62, top - 0.48, 0, 0.75);   // çörten
    // avluya bakan arka yüz: kapı ve pencereler
    for (let i = 0; i < 3; i++) { const c = ((i + 0.5) * L) / 3; if (i === 1) { door(k, f[2], c, COURT, 1.05, 2.2, 0.02); bar(k.plain, f[2], c - 0.68, c + 0.68, COURT + 2.2, COURT + 2.42, 0, 0.09); for (const e of [-0.68, 0.53]) bar(k.plain, f[2], c + e, c + e + 0.15, COURT, COURT + 2.2, 0, 0.09); } else grille(k, f[2], c, COURT + 0.9, 0.9, 1.5, 0.02); } };
  room(ROW.room, -5.9, 5); room([ROW.roomE[0], ROW.roomE[1]], -6.1, 7, FT);
}
/** Nişin üstündeki dilimli küçük tepelik */
const crownlet = (k: Kit, f: Frame, c: number, y: number) => { k.plain.tint = PALE; crest(k.plain, f, c, y, 0.78, 0.06, 0.07, 0.62); };

/** Dershane alınlığındaki yan yana üç dilimli kemer kabartması (ortak konsollara iner) */
function relief(k: Kit, F: Frame, w: number, y: number) {
  const g = (w - 0.7) / 3, half: V2[] = [[-0.5, -0.12], [-0.5, 0.12], [-0.47, 0.36], [-0.38, 0.56], [-0.27, 0.64], [-0.24, 0.66], [-0.22, 0.8], [-0.14, 0.95], [-0.05, 1.03], [0, 1.1]], L = [...half, ...half.slice(0, -1).reverse().map(([a, b]): V2 => [-a, b])], n: P3 = [F.n[0], 0, F.n[1]]; k.plain.tint = PALE;
  for (const e of [-1, 0, 1]) { const c = w / 2 + e * g, up = e ? 0 : 0.12, out = L.map(([a, b]): V2 => [c + a * g, y + b * 1.15 + up * Number(b > 0)]), inn = L.map(([a, b]): V2 => [c + a * (g - 0.26), y + b * 1.15 - (b > 0 ? 0.12 : 0) + up * Number(b > 0)]);
    for (let i = 1; i < L.length; i++) { const [p, q, r, t] = [inn[i - 1], inn[i], out[i], out[i - 1]]; k.plain.quad(pt(F, p[0], p[1], 0.17), pt(F, q[0], q[1], 0.17), pt(F, r[0], r[1], 0.17), pt(F, t[0], t[1], 0.17), n, [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); for (const [a, b, s] of [[p, q, -1], [t, r, 1]] as [V2, V2, number][]) { const dx = b[0] - a[0], dy = b[1] - a[1]; k.plain.quad(pt(F, a[0], a[1], 0.17), pt(F, b[0], b[1], 0.17), pt(F, b[0], b[1], 0.05), pt(F, a[0], a[1], 0.05), [-dy * s * F.u[0], dx * s + 0.001, -dy * s * F.u[1]], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); } } }
  for (let i = 0; i < 4; i++) bar(k.plain, F, w / 2 + (i - 1.5) * g - 0.15, w / 2 + (i - 1.5) * g + 0.15, y - (i % 3 ? 0.3 : 0.7), y - 0.1, 0, 0.2);
}
/* ===================== medrese ===================== */
function medrese(k: Kit) {
  const C = COURTYARD, top = COURT + 4.75, y0 = -0.4, spr = COURT + 2.3; k.tint(C0);
  const R = (x0: number, x1: number, z0: number, z1: number): V2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];   // kenarlar: güney, doğu, kuzey, batı
  const nr = R(C.north.x0, C.north.x1, C.north.z0, C.north.z1), er = R(C.east.x0, C.east.x1 + 0.2, C.east.z0, C.east.z1), wr = R(C.west.x0, C.west.x1, C.west.z0, C.west.z1);
  const fn = mass(k, nr, y0, top), fe = mass(k, er, y0, top), fw = mass(k, wr, y0, top); k.tint(CREAM); cornice(k.plain, nr, top + 0.05); cornice(k.plain, er, top + 0.05); cornice(k.plain, wr, top + 0.05);
  // öğrenci odaları: kapı, pencere, kapı...
  const cells = (f: Frame, a: number, b: number) => { const n = Math.round((b - a) / 1.75), g = (b - a) / n; for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * g; k.plain.tint = PALE; if (i % 2 === 0) { door(k, f, c, COURT + 0.16, 0.92, 2.0, 0.03); bar(k.plain, f, c - 0.6, c + 0.6, COURT + 2.16, COURT + 2.36, 0, 0.08); for (const e of [-0.6, 0.46]) bar(k.plain, f, c + e, c + e + 0.14, COURT, COURT + 2.16, 0, 0.08); } else grille(k, f, c, COURT + 0.95, 0.86, 1.35, 0.03); } bar(k.plain, f, a, b, COURT, COURT + 0.16, 0, 0.7); };
  const D = C.dershane, xl = D.x - D.w / 2, xr = D.x + D.w / 2; cells(fn[0], C.west.x1 - C.north.x0 + 0.2, xl - C.north.x0); cells(fn[0], xr - C.north.x0, C.east.x0 - C.north.x0 - 0.2); cells(flipU(fe[3]), 0.2, C.east.z1 - C.east.z0 - 0.3); cells(fw[1], 0.2, C.west.z1 - C.west.z0 - 0.3);
  // revaklar
  const arc = (a: V2, b: V2, n: number, inward: V2) => { const l = hypot(b[0] - a[0], b[1] - a[1]), f: Frame = { o: a, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: inward }, g = l / n, hs = Array.from({ length: n }, (_, i): Hole => ({ c: (i + 0.5) * g, w: g - 0.36, y0: spr, h: min(1.55, (g - 0.36) / 2), kind: 'yuvarlak' })); hs.forEach((h) => { h.h = h.w / 2; }); k.tint(C0); const fo: Frame = { ...f, o: [a[0] + inward[0] * 0.23, a[1] + inward[1] * 0.23] }; wall(k.stone, fo, 0, l, spr, top - 0.1, hs, 0.46); k.tint(CREAM); hs.forEach((h) => archFrame(k.plain, fo, h, spr, 0.13, 0.045, SC)); bar(k.plain, fo, 0, l, top - 0.34, top - 0.2, 0, 0.12); bar(k.plain, fo, -0.1, l + 0.1, top - 0.2, top, 0, 0.22); bar(k.metal, fo, 0, l, spr + 0.03, spr + 0.07, -0.25, -0.21); };
  const P = C.north.porch; arc([C.west.porch, P], [xl, P], 7, [0, 1]); arc([xr, P], [C.east.porch, P], 6, [0, 1]); arc([C.east.porch, P], [C.east.porch, C.east.z1], 8, [-1, 0]); arc([C.west.porch, P], [C.west.porch, C.west.z1], 5, [1, 0]);
  PORCH_COLS.forEach(([x, z]) => { k.plain.tint = PALE; column(k.plain, x, z, COURT, spr - COURT, 0.17); });
  // revak damı ve tavanı
  const roof = (p: V2[]) => { k.plain.tint = ASH; k.plain.flat(p, top - 0.02, SC); k.inner.tint = [0.84, 0.76, 0.62]; k.inner.flat(p, top - 0.4, SC, true); }; roof([[C.west.porch, C.north.z1], [xl, C.north.z1], [xl, P + 0.2], [C.west.porch, P + 0.2]]); roof([[xr, C.north.z1], [C.east.porch, C.north.z1], [C.east.porch, P + 0.2], [xr, P + 0.2]]); roof([[C.east.porch - 0.2, C.north.z1], [C.east.x0, C.north.z1], [C.east.x0, C.east.z1], [C.east.porch - 0.2, C.east.z1]]); roof([[C.west.x1, C.north.z1], [C.west.porch + 0.2, C.north.z1], [C.west.porch + 0.2, C.west.z1], [C.west.x1, C.west.z1]]);
  k.plain.tint = CREAM; for (const [q, a, c] of [[fn[0], C.west.x1 - C.north.x0, xl - C.north.x0], [fn[0], xr - C.north.x0, C.east.x0 - C.north.x0], [fe[3], 0, C.east.z1 - C.east.z0], [fw[1], 0, C.west.z1 - C.west.z0]] as [Frame, number, number][]) bar(k.plain, q, a, c, top - 0.66, top - 0.4, 0, 0.16);
  // ortadaki kubbeli dershane-mescit: dilimli alınlık
  const dp = R(xl, xr, C.north.z1, D.z), f = mass(k, dp, COURT - 0.3, top + 0.35); k.tint(CREAM); cornice(k.plain, [dp[1], dp[2]], top + 0.35); cornice(k.plain, [dp[3], dp[0]], top + 0.35);
  const F = f[0], w = D.w, G: V2[] = [[0, 0], [0, 0.35], [0.55, 0.38], [0.8, 0.9], [1.35, 1.25], [1.9, 1.45], [2.3, 1.95], [2.9, 2.35], [w / 2, 2.55]], gable = [...G, ...G.slice(0, -1).reverse().map(([a, b]): V2 => [w - a, b])]; k.stone.tint = C0;
  for (const [d, n] of [[0.06, 1], [-0.5, -1]]) for (let i = 1; i < gable.length; i++) { const a = gable[i - 1], b = gable[i]; if (b[0] - a[0] < 0.01) continue; k.stone.quad(pt(F, a[0], top + 0.3, d), pt(F, b[0], top + 0.3, d), pt(F, b[0], top + 0.3 + b[1], d), pt(F, a[0], top + 0.3 + a[1], d), [F.n[0] * n, 0, F.n[1] * n], [a[0] / SC, 0, b[0] / SC, 0, b[0] / SC, b[1] / SC, a[0] / SC, a[1] / SC]); }
  k.plain.tint = PALE; for (let i = 1; i < gable.length; i++) { const a = gable[i - 1], b = gable[i], y = top + 0.3; k.plain.quad(pt(F, a[0], y + a[1], 0.14), pt(F, b[0], y + b[1], 0.14), pt(F, b[0], y + b[1], -0.5), pt(F, a[0], y + a[1], -0.5), [-(b[1] - a[1]), b[0] - a[0] + 0.01, 0], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); k.plain.quad(pt(F, a[0], y + a[1], 0.14), pt(F, b[0], y + b[1], 0.14), pt(F, b[0], y + b[1] - 0.2, 0.14), pt(F, a[0], y + a[1] - 0.2, 0.14), [F.n[0], 0, F.n[1]], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); }
  for (const e of [-1, 1]) grille(k, F, w / 2 + e * 1.3, COURT + 0.85, 1.0, 1.55, 0.03); relief(k, F, w, COURT + 4.15);
  k.plain.tint = [0.3, 0.36, 0.28]; bar(k.plain, F, w / 2 - 0.62, w / 2 + 0.62, COURT + 3.15, COURT + 3.95, 0, 0.05);   // kitabe
  const dz = (C.north.z0 + D.z) / 2; k.stone.tint = C0; prism(k.stone, D.x, dz - 0.6, 8, 3, 3, top + 0.35, top + 1.25, PI / 8); k.stone.tint = [0.78, 0.75, 0.7]; k.stone.lathe(D.x, dz - 0.6, domeProf(2.75, 2.2, top + 1.25), 26, SC); alem(k, D.x, dz - 0.6, top + 3.42, 0.9);
  // havuz
  k.water.flat([[C.pool.x - C.pool.hw + 0.1, C.pool.z - C.pool.hd + 0.1], [C.pool.x + C.pool.hw - 0.1, C.pool.z - C.pool.hd + 0.1], [C.pool.x + C.pool.hw - 0.1, C.pool.z + C.pool.hd - 0.1], [C.pool.x - C.pool.hw + 0.1, C.pool.z + C.pool.hd - 0.1]], COURT + 0.5, SC);
  const Q = C.pool, rim = COURT + 0.95; k.plain.tint = PALE; k.stone.tint = [1.06, 1.03, 0.98]; for (const [x, z, hu, hv] of [[Q.x, Q.z - Q.hd + 0.2, Q.hw, 0.2], [Q.x, Q.z + Q.hd - 0.2, Q.hw, 0.2], [Q.x - Q.hw + 0.2, Q.z, 0.2, Q.hd], [Q.x + Q.hw - 0.2, Q.z, 0.2, Q.hd]]) { k.stone.box(x, z, COURT, 0.8, hu, hv, 1, 0, SC); k.plain.box(x, z, COURT, 0.16, hu + 0.09, hv + 0.09, 1, 0, SC); k.plain.box(x, z, rim - 0.16, 0.16, hu + 0.08, hv + 0.08, 1, 0, SC, true); }
  k.plain.tint = [0.5, 0.5, 0.44]; k.plain.flat([[Q.x - Q.hw, Q.z - Q.hd], [Q.x + Q.hw, Q.z - Q.hd], [Q.x + Q.hw, Q.z + Q.hd], [Q.x - Q.hw, Q.z + Q.hd]], COURT + 0.12, SC); k.plain.tint = PALE; k.plain.lathe(Q.x, Q.z, [[0.2, COURT + 0.1], [0.13, COURT + 0.3], [0.1, COURT + 0.8], [0.34, COURT + 0.95], [0.38, COURT + 1.02], [0.0001, COURT + 1.0]], 14, SC);
  gate(k);
  // bahçenin kuzey duvarı ve kuzeybatıdaki yapı
  k.tint(C0); wall(k.stone, { o: [-31.5, -28.4], u: [1, 0], n: [0, 1] }, 0, 68.6, y0, COURT + 3.1, [], 1); k.plain.tint = CREAM; k.plain.box(2.8, -28.9, COURT + 3.1, 0.16, 34.3, 0.58, 1, 0, SC, true); for (let x = -28; x < 36; x += 4.6) crestCap(k, x, -28.9, COURT + 3.26);
  k.stone.tint = C0; const nw: V2[] = [[-53.6, -19.6], [-31.5, -19.6], [-31.5, -29.4], [-53.6, -29.4]], g = mass(k, nw, y0, 5.6); k.tint(CREAM); cornice(k.plain, nw, 5.65); for (let i = 0; i < 4; i++) { const c = 11 + i * 3; if (i === 1) door(k, g[0], c, COURT, 1.1, 2.2, 0.03); else grille(k, g[0], c, COURT + 0.9, 0.95, 1.5, 0.03); } for (const c of [2.4, 5.2, 7.6]) grille(k, g[0], c, 1.2, 0.95, 1.6, 0.03);
  // göl kıyısındaki dört ayaklı küçük kubbeli yapı
  const K = KIOSK; k.stone.tint = C0; k.stone.box(K.x, K.z, -0.4, COURT + 0.4, K.h, K.h, 1, 0, SC); const ks = COURT + 2.0; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { k.plain.tint = PALE; column(k.plain, K.x + a * (K.h - 0.22), K.z + b * (K.h - 0.22), COURT, ks - COURT, 0.15); }
  for (const [n, u] of [[[0, 1], [1, 0]], [[0, -1], [1, 0]], [[1, 0], [0, 1]], [[-1, 0], [0, 1]]] as [V2, V2][]) { const fk: Frame = { o: [K.x + n[0] * K.h - u[0] * K.h, K.z + n[1] * K.h - u[1] * K.h], u, n }, h: Hole = { c: K.h, w: K.h * 2 - 0.8, y0: ks, h: K.h - 0.4, kind: 'yuvarlak' }; k.stone.tint = C0; wall(k.stone, fk, 0, K.h * 2, ks, ks + 1.5, [h], 0.42); k.plain.tint = CREAM; archFrame(k.plain, fk, h, ks, 0.1, 0.04, SC); bar(k.plain, fk, -0.08, K.h * 2 + 0.08, ks + 1.38, ks + 1.52, 0, 0.1); }
  k.stone.tint = [0.76, 0.73, 0.68]; k.stone.lathe(K.x, K.z, domeProf(K.h * 1.02, 1.25, ks + 1.5), 20, SC); alem(k, K.x, K.z, ks + 2.72, 0.6);
}
const flipU = (f: Frame): Frame => f;
const crestCap = (k: Kit, x: number, z: number, y: number) => { k.plain.tint = CREAM; k.plain.box(x, z, y, 0.5, 0.3, 0.3, 1, 0, SC); k.plain.lathe(x, z, [[0.3, y + 0.5], [0.22, y + 0.68], [0.0001, y + 0.95]], 8, SC); };
/** Doğu kapısı: koyu-açık taş örgülü söveler ve ışın gibi açılan alınlık */
function gate(k: Kit) {
  const C = COURTYARD, x = C.east.x1 + 0.2, top = COURT + 4.75, za = C.east.z1, zb = 10.05, f: Frame = { o: [x, zb], u: [0, -1], n: [1, 0] }, L = zb - za, c = zb - C.gate.z, W = 2.9, big: Hole = { c, w: W, y0: -0.4, h: 4.75, kind: 'yuvarlak' }, small: Hole = { c, w: C.gate.hw * 2, y0: -0.4, h: 2.95, kind: 'sivri' };
  k.tint(C0); face(k.stone, f, 0, L, -0.4, top, [big], 0.36, undefined, SC); const fi: Frame = { ...f, o: [x - 0.36, zb] }; face(k.stone, fi, c - W / 2, c + W / 2, -0.4, 4.4, [small], 0.64, undefined, SC);
  const fb: Frame = { o: [x - 1, zb], u: [0, -1], n: [-1, 0] }; face(k.stone, fb, 0, L, -0.4, top, [small], 0, undefined, SC); k.plain.tint = ASH; k.plain.flat([[x, zb], [x, za], [x - 1, za], [x - 1, zb]], top, SC); k.plain.tint = CREAM; cornice(k.plain, [[x, zb], [x, za], [x - 1, za], [x - 1, zb]], top + 0.05);
  const sp = 1.42, r0 = C.gate.hw + 0.04, r1 = W / 2 + 0.55, ys = 2.86;
  for (let i = 0; i < 11; i++) { k.plain.tint = i % 2 ? SOFT : PALE; const y = i * 0.26; for (const e of [-1, 1]) { bar(k.plain, f, c + e * (W / 2 + 0.27) - 0.28, c + e * (W / 2 + 0.27) + 0.28, y, y + 0.26, -0.02, 0.07); bar(k.plain, fi, c + e * (r0 + (W / 2 - r0) / 2) - (W / 2 - r0) / 2, c + e * (r0 + (W / 2 - r0) / 2) + (W / 2 - r0) / 2, y, y + 0.26, 0, 0.04); } }
  void sp; const ray = (fr: Frame, a0: number, a1: number, ra: number, rb: number, y: number, d: number) => { const P = (a: number, r: number): P3 => pt(fr, c + cos(a) * r, y + sin(a) * r, d); k.plain.quad(P(a0, ra), P(a1, ra), P(a1, rb), P(a0, rb), [1, 0, 0], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); };
  for (let i = 0; i < 15; i++) { k.plain.tint = i % 2 ? SOFT : PALE; ray(f, (i / 15) * PI, ((i + 1) / 15) * PI, W / 2, r1, ys + 0.04, 0.07); }
  for (let i = 0; i < 13; i++) { k.plain.tint = i % 2 ? SOFT : PALE; ray(fi, (i / 13) * PI, ((i + 1) / 13) * PI, 0.62, W / 2, 2.55 + 0.35, 0.045); }
  // kapının üstünde kuzeye doğru üç kemerli küçük köşk
  { const a = c - 0.3, b = a + 4.1, y1 = top + 2.35, h3: Hole[] = [0.85, 2.05, 3.25].map((q) => ({ c: a + q, w: 0.82, y0: top + 0.5, h: 1.45, kind: 'yuvarlak' })); k.tint(C0); wall(k.stone, f, a, b, top, y1, h3, 0.3); wall(k.stone, { ...f, o: [x - 0.7, zb] }, a, b, top, y1, h3, 0.3); k.plain.tint = CREAM; bar(k.plain, f, a - 0.1, b + 0.1, y1, y1 + 0.2, -1.1, 0.1); for (const e of [a + 0.01, b - 0.29]) bar(k.stone, f, e, e + 0.28, top, y1, -0.72, -0.28); }
  // geçit: yan duvarlar (güneyde oda), tonoz, basamaklar
  k.stone.tint = C0; wall(k.stone, { o: [x - 1, C.gate.z + 1.72], u: [-1, 0], n: [0, -1] }, 0, 3.6, 0, top, [], 0.3); k.inner.tint = [0.8, 0.72, 0.58]; k.inner.flat([[98.4, C.gate.z - 1.75], [x - 1, C.gate.z - 1.75], [x - 1, C.gate.z + 1.75], [98.4, C.gate.z + 1.75]], COURT + 3.2, SC, true); k.plain.tint = ASH; k.plain.flat([[98.4, za], [x - 1, za], [x - 1, zb - 1.95], [98.4, zb - 1.95]], top - 0.01, SC); k.plain.tint = CREAM; cornice(k.plain, [[98.5, za], [x - 1, za], [x - 1, zb - 1.95], [98.5, zb - 1.95]], top + 0.05); k.stone.tint = C0; wall(k.stone, { o: [98.5, za - 0.05], u: [0, 1], n: [-1, 0] }, 0, 3.8, COURT, top, [{ c: 1.78, w: 2.6, y0: COURT, h: 2.8, kind: 'yuvarlak' }], 0.4);
  for (let i = 0; i < 7; i++) { k.paving.tint = PALE; k.paving.box(101.6 + (i + 0.5) * (2.6 / 7) + 0, C.gate.z + 0.05, -0.2, 0.2 + COURT * (1 - i / 7), 2.6 / 14, 1.68, 1, 0, SC); }
}

/* ===================== Halilürrahman Camii ve batı medresesi ===================== */
function halil(k: Kit) {
  const y0 = WATER_Y - 0.4, top = 5.7, H = HALIL; k.tint([1.03, 1.02, 1.0]);
  const main: V2[] = [hal(0, 0), hal(H.w, 0), hal(H.w, H.d), hal(0, H.d)], sideB: V2[] = [hal(-7, 2.9), hal(0.1, 2.9), hal(0.1, 11.6), hal(-7, 11.6)];
  const wn = [3.4, 6.2, 9.4, 12.4].map((c): Hole => ({ c, w: 0.95, y0: 0.95, h: 1.75, kind: 'düz' })); const side = (q: number[]) => q.map((c): Hole => ({ c, w: 0.95, y0: 1.5, h: 1.75, kind: 'düz' })), sE = side([3, 7.2, 11.4, 15.6]), sS = side([2.6, 6.5, 10.4, 14.3]), f = mass(k, main, y0, top, [wn, sE, sS, undefined], 0.3), g = mass(k, sideB, y0, top + 0.05); wn.forEach((h) => grille(k, f[0], h.c, 0.98, 0.93, 1.7, -0.24)); [sE, sS].forEach((q, i) => { const F = f[i + 1], l = i ? H.w : H.d; q.forEach((h) => grille(k, F, h.c, 1.53, 0.93, 1.7, -0.24)); k.stone.tint = [0.94, 0.93, 0.91]; bar(k.stone, F, 0, l, y0, 0.42, 0, 0.1); k.plain.tint = PALE; bar(k.plain, F, 0, l, 0.42, 0.52, 0, 0.14); bar(k.plain, F, 0, l, 4.3, 4.42, 0, 0.06); });
  k.tint(PALE); cornice(k.plain, main, top + 0.05, 0.16, 0.3); cornice(k.plain, sideB, top + 0.1, 0.16, 0.3);
  // kapılar: kuzeybatıda ve kuzeydoğuda
  const ff = f[0]; door(k, ff, 0.95, 0.02, 1.15, 2.3, 0.02); door(k, ff, 15.6, 0.02, 1.15, 2.3, 0.02); for (const c of [0.95, 15.6]) { k.plain.tint = PALE; bar(k.plain, ff, c - 0.76, c + 0.76, 2.32, 2.58, 0, 0.1); for (const e of [-0.76, 0.58]) bar(k.plain, ff, c + e, c + e + 0.18, 0, 2.32, 0, 0.1); }
  for (const [c, w] of [[1.6, 0.95], [5.3, 1.05]]) { door(k, g[0], c, 0.02, w, 2.15, 0.02); archFrame(k.plain, g[0], { c, w: w + 0.04, y0: 0, h: 2.35, kind: 'yuvarlak' }, 0, 0.16, 0.06, SC); } bar(k.plain, g[0], 3.05, 3.85, 1.55, 2.6, 0, 0.09); bar(k.plain, g[0], 2.95, 3.95, 2.6, 2.75, 0, 0.14);
  // kurşun kaplı iki kubbe: dikişli
  const lead = (x: number, z: number, r: number, y: number) => { k.stone.tint = C0; k.stone.lathe(x, z, [[r * 1.08, y], [r * 1.08, y + 0.3]], 24, SC); k.lead.lathe(x, z, domeProf(r, r * 0.82, y + 0.3), 30, SC); for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI, P = domeProf(r + 0.03, r * 0.82 + 0.03, y + 0.3); for (let j = 1; j < 9; j++) { const [r0, h0] = P[j - 1], [r1, h1] = P[j], sx = cos(a) * 0.035, sz = -sin(a) * 0.035; k.lead.quad([x + sin(a) * r0 - sx, h0, z + cos(a) * r0 - sz], [x + sin(a) * r0 + sx, h0, z + cos(a) * r0 + sz], [x + sin(a) * r1 + sx, h1, z + cos(a) * r1 + sz], [x + sin(a) * r1 - sx, h1, z + cos(a) * r1 - sz], [sin(a), 0.5, cos(a)], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1]); } } alem(k, x, z, y + 0.3 + r * 0.82, 0.7); };
  const [ax, az] = hal(H.w * 0.42, H.d * 0.45), [bx, bz] = hal(-3.4, 7); lead(ax, az, 3.1, top + 0.05); lead(bx, bz, 2.6, top + 0.1);
  // kare minare: silmelerle üç bölüm, üstte çift at nalı kemerli açıklık
  const [mx, mz] = hal(-2.2, 13.4), u = H.u, hw = 1.55; k.stone.tint = C0; k.stone.box(mx, mz, y0, 7.6 - y0, hw + 0.12, hw + 0.12, u[0], u[1], SC); k.plain.tint = PALE; k.plain.box(mx, mz, 7.6, 0.22, hw + 0.2, hw + 0.2, u[0], u[1], SC, true); k.stone.box(mx, mz, 7.8, 7.0, hw, hw, u[0], u[1], SC); k.plain.box(mx, mz, 14.8, 0.24, hw + 0.12, hw + 0.12, u[0], u[1], SC, true);
  const by = 15.04, bt = 19; for (const q of [0, 1, 2, 3]) { const a = (q * PI) / 2, n: V2 = [H.n[0] * cos(a) + H.u[0] * sin(a), H.n[1] * cos(a) + H.u[1] * sin(a)], t: V2 = [n[1], -n[0]], F: Frame = { o: [mx + n[0] * hw - t[0] * hw, mz + n[1] * hw - t[1] * hw], u: t, n }; const hs = [-1, 1].map((e): Hole => ({ c: hw + e * 0.47, w: 0.78, y0: by + 0.35, h: 2.5, kind: 'yuvarlak' })); k.stone.tint = C0; wall(k.stone, F, 0, hw * 2, by, bt, hs, 0.42); k.plain.tint = PALE; hs.forEach((h) => archFrame(k.plain, F, { ...h, y0: by + 2.0, h: 0.85 }, 0, 0.1, 0.06, SC));
    for (const e of [0, -0.9, 0.9]) { const p = pt(F, hw + e, 0, 0.0 - (e ? 0 : 0.15)); column(k.plain, p[0], p[2], by + 0.35, 1.72, 0.085); } bar(k.plain, F, 0, hw * 2, by + 0.22, by + 0.36, 0, 0.08); }
  k.plain.box(mx, mz, bt, 0.2, hw + 0.1, hw + 0.1, u[0], u[1], SC, true); k.plain.box(mx, mz, bt + 0.2, 0.18, hw + 0.24, hw + 0.24, u[0], u[1], SC, true); k.plain.tint = ASH; k.plain.box(mx, mz, bt + 0.38, 0.1, hw + 0.05, hw + 0.05, u[0], u[1], SC);
  // batı medresesi: altta kemerli odalar, üstte revak
  const W = WEST, l = hypot(W.b[0] - W.a[0], W.b[1] - W.a[1]), wu: V2 = [(W.b[0] - W.a[0]) / l, (W.b[1] - W.a[1]) / l], wn2: V2 = [-wu[1] * -1, -wu[0]], n: V2 = wn2[0] > 0 ? wn2 : [-wn2[0], -wn2[1]], WF: Frame = { o: W.a, u: wu, n }, mid = 3.5, tw = 7.3; k.tint([1.02, 1.01, 0.99]);
  const lowH = [2.6, 7.2, 11.8, 15.6].map((c): Hole => ({ c, w: 2.3, y0: 0, h: 2.75, kind: 'sivri' })); face(k.stone, WF, 0, l, y0, mid, lowH, 0.5, undefined, SC); lowH.forEach((h, i) => { panel(k.stone, WF, h.c - 1.15, h.c + 1.15, 0, 2.8, -0.5); if (i % 2) door(k, WF, h.c, 0, 1.1, 2.05, -0.47); else grille(k, WF, h.c, 0.8, 1.2, 1.4, -0.46); k.plain.tint = PALE; archFrame(k.plain, WF, h, 0, 0.18, 0.06, SC); });
  const nb = 7, bg = l / nb, uh = Array.from({ length: nb }, (_, i): Hole => ({ c: (i + 0.5) * bg, w: bg - 0.4, y0: mid + 1.95, h: (bg - 0.4) / 2, kind: 'yuvarlak' })); wall(k.stone, WF, 0, l, mid + 1.95, tw, uh, 0.4); uh.forEach((h) => archFrame(k.plain, WF, h, 0, 0.12, 0.05, SC)); for (let i = 0; i <= nb; i++) { const p = pt(WF, min(l - 0.2, max(0.2, i * bg)), 0, -0.2); column(k.plain, p[0], p[2], mid, 1.95, 0.14); }
  bar(k.plain, WF, 0, l, mid - 0.14, mid + 0.04, -0.4, 0.14); for (let i = 0; i < l * 3.2; i++) bar(k.plain, WF, 0.1 + i / 3.2, 0.2 + i / 3.2, mid + 0.04, mid + 0.75, -0.16, -0.07); bar(k.plain, WF, 0, l, mid + 0.75, mid + 0.86, -0.22, -0.02);
  const back: Frame = { ...WF, o: [W.a[0] - n[0] * 2.4, W.a[1] - n[1] * 2.4] }; face(k.stone, back, 0, l, mid, tw, [], 0, undefined, SC); for (let i = 0; i < nb; i++) if (i % 2) door(k, back, (i + 0.5) * bg, mid, 1, 2, 0.03); else grille(k, back, (i + 0.5) * bg, mid + 0.8, 0.9, 1.3, 0.03);
  const Pw = (s: number, d: number) => { const p = pt(WF, s, 0, d); return [p[0], p[2]] as V2; }; k.plain.tint = PALE; k.plain.flat([Pw(0, 0), Pw(l, 0), Pw(l, -2.4), Pw(0, -2.4)], mid, SC); k.plain.tint = ASH; k.plain.flat([Pw(-0.1, 0.1), Pw(l, 0.1), Pw(l, -W.w), Pw(-0.1, -W.w)], tw, SC); k.stone.tint = C0; for (const s of [0, l]) { const e: Frame = { o: Pw(s, -W.w), u: n, n: s ? wu : [-wu[0], -wu[1]] }; face(k.stone, e, 0, W.w, y0, mid, [], 0, undefined, SC); face(k.stone, e, 0, W.w - 2.4, mid, tw, [], 0, undefined, SC); } face(k.stone, { o: Pw(0, -W.w), u: wu, n: [-n[0], -n[1]] }, 0, l, y0, tw, [], 0, undefined, SC); k.plain.tint = CREAM; bar(k.plain, WF, -0.1, l, tw - 0.02, tw + 0.2, -0.45, 0.16);
  // güney kolu: büyük sağır kemer, altta iki kemerli açıklık, üstte pencereler
  const sa: V2 = [-59.6, 10.7], sb = W.c, sl = hypot(sb[0] - sa[0], sb[1] - sa[1]), su: V2 = [(sb[0] - sa[0]) / sl, (sb[1] - sa[1]) / sl], sn: V2 = [su[1], -su[0]], SFm: Frame = { o: sa, u: su, n: sn }, T = 7.3, two = [4.6, 8.0, 12.2].map((c): Hole => ({ c, w: 2.5, y0: 0, h: 2.9, kind: 'yuvarlak' })); k.tint([1.03, 1.02, 1]);
  face(k.stone, SFm, 0, sl, y0, T, two, 0.9, undefined, SC); two.forEach((h, i) => { panel(k.stone, SFm, h.c - 1.25, h.c + 1.25, 0, 2.9, -0.9); if (i === 1) grille(k, SFm, h.c, 0.9, 1.1, 1.4, -0.86); else door(k, SFm, h.c, 0, 1.15, 2.1, -0.86); k.plain.tint = PALE; archFrame(k.plain, SFm, h, 0, 0.18, 0.06, SC); }); archFrame(k.plain, SFm, { c: 6.3, w: 8.2, y0: 1.8, h: 4.9, kind: 'sivri' }, 0, 0.24, 0.1, SC); for (const c of [5, 7.6]) { panel(k.dark, SFm, c - 0.42, c + 0.42, 4.1, 5.4, 0.03); archFrame(k.plain, SFm, { c, w: 0.88, y0: 4.05, h: 1.4, kind: 'yuvarlak' }, 0, 0.13, 0.09, SC); }
  const Ps = (s: number, d: number) => { const p = pt(SFm, s, 0, d); return [p[0], p[2]] as V2; }; k.plain.tint = ASH; k.plain.flat([Ps(0, 0), Ps(sl, 0), Ps(sl, -7.6), Ps(0, -7.6)], T, SC); k.stone.tint = C0; face(k.stone, { o: Ps(sl, 0), u: [-sn[0], -sn[1]], n: su }, 0, 7.6, y0, T, [], 0, undefined, SC); face(k.stone, { o: Ps(0, -7.6), u: su, n: [-sn[0], -sn[1]] }, 0, sl, y0, T, [], 0, undefined, SC); face(k.stone, { o: Ps(0, 0), u: [-sn[0], -sn[1]], n: [-su[0], -su[1]] }, 0, 7.6, y0, T, [], 0, undefined, SC); k.plain.tint = CREAM; bar(k.plain, SFm, 0, sl, T - 0.02, T + 0.2, -0.45, 0.16);
  // medrese ile cami arasındaki dar kama: duvarla kapalı
  k.stone.tint = C0; const kp: V2[] = [Ps(sl - 0.05, -7.5), hal(-6.9, 11.5), hal(-6.9, 4), Ps(sl - 0.05, -1)]; mass(k, kp, y0, 5.2); k.plain.tint = CREAM; const [ka, kb] = kp, kl = hypot(kb[0] - ka[0], kb[1] - ka[1]); k.plain.box((ka[0] + kb[0]) / 2, (ka[1] + kb[1]) / 2, 5.08, 0.18, kl / 2, 0.12, (kb[0] - ka[0]) / kl, (kb[1] - ka[1]) / kl, SC, true);
}
/** Doğu ucundaki revak ve güneydeki küçük taş yapılar */
function others(k: Kit) {
  const [a, b, n] = EAST_ARC, l = hypot(b[0] - a[0], b[1] - a[1]), f: Frame = { o: a, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: [-(b[1] - a[1]) / l * -1 * -1, 0] }; f.n = [-f.u[1], f.u[0]]; const y = 0.95; k.tint(C0); wall(k.stone, { ...f, o: [a[0] - f.n[0] * 0 , a[1]] }, 0, l, WATER_Y - 1, y, [], 0.5); k.plain.tint = PALE; bar(k.plain, f, 0, l, y, y + 0.1, -0.58, 0.08); lakeArcade(k, f, 0, l, n, 0, y + 0.1);
}

export function Buildings({ m }: { m: Mats }) {
  const list = useMemo(() => { const k = new Kit(); mosque(k); shoreRow(k); medrese(k); halil(k); others(k);
    return (Object.entries(k) as [keyof Mats, Buf][]).filter(([, b]) => b instanceof Buf && !b.empty).map(([n, b]) => [n, b.geo()] as const); }, []);
  return <group>{list.map(([n, g]) => <mesh key={n} geometry={g} material={m[n]} castShadow={n !== 'light' && n !== 'carpet'} receiveShadow={n !== 'light'} />)}</group>;
}
export { archDrop, face, framed, Kit, column, panel, bar, wall, archFrame, mass, cornice, prism, domeProf, pt, CREAM, PALE, ASH, C0, SC };
export type { THREE };
