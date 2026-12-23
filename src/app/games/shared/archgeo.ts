/** birleştirilmiş geometri araçları: dörtgen toplayıcı, kemer delikli duvar yüzü, sütun, kutu; 200 m'lik parçalara bölünmüş ağlar */
import * as THREE from 'three';
export type P3 = [number, number, number];
export class Buf {
  p: number[] = []; n: number[] = []; u: number[] = []; c: number[] | null = null; tint: P3 = [1, 1, 1];
  constructor(color = false) { if (color) this.c = []; }
  private v(p: P3, n: P3, u: number, w: number) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u, w); if (this.c) this.c.push(this.tint[0], this.tint[1], this.tint[2]); }
  /** a,b,c,d sırayla; n: istenen dışa yön (sıra gerekirse çevrilir); na..nd: köşe normalleri (eğri yüzey) */
  quad(a: P3, b: P3, c: P3, d: P3, n: P3, uv: number[], N?: P3[]) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
    let cx = uy * wz - uz * wy + wy * vz - wz * vy, cy = uz * wx - ux * wz + wz * vx - wx * vz, cz = ux * wy - uy * wx + wx * vy - wy * vx; const L = Math.hypot(cx, cy, cz); if (L < 1e-9) return; cx /= L; cy /= L; cz /= L;
    const f = cx * n[0] + cy * n[1] + cz * n[2] < 0, m: P3 = f ? [-cx, -cy, -cz] : [cx, cy, cz], q: [P3, P3, number, number][] = [[a, N?.[0] ?? m, uv[0], uv[1]], [b, N?.[1] ?? m, uv[2], uv[3]], [c, N?.[2] ?? m, uv[4], uv[5]], [d, N?.[3] ?? m, uv[6], uv[7]]];
    for (const i of f ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) this.v(...q[i]);
  }
  /** Dışbükey ya da içbükey yatay çokgen (y yüksekliğinde, yukarı bakar) */
  flat(poly: [number, number][], y: number, s = 5, down = false) {
    const pts = poly.map(([x, z]) => new THREE.Vector2(x, z)), n: P3 = [0, down ? -1 : 1, 0];
    for (const t of THREE.ShapeUtils.triangulateShape(pts, [])) { const [a, b, c] = t.map((i) => pts[i]), cr = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); for (const q of (cr > 0) !== down ? [a, c, b] : [a, b, c]) this.v([q.x, y, q.y], n, q.x / s, q.y / s); }
  }
  /** Yönlü kutu: merkez (x,z), taban y0, u ekseni (ux,uz); alt yüz çizilmez */
  box(x: number, z: number, y0: number, h: number, hu: number, hv: number, ux = 1, uz = 0, s = 5, bottom = false) {
    const vx = -uz, vz = ux, P = (a: number, b: number, y: number): P3 => [x + ux * a + vx * b, y, z + uz * a + vz * b], y1 = y0 + h, k = (x + z) * 0.37;
    for (const [a, b, nx, nz, w, o] of [[hu, hv, vx, vz, hu, 0], [hu, -hv, -vx, -vz, hu, 0]] as number[][]) this.quad(P(-a, b, y0), P(a, b, y0), P(a, b, y1), P(-a, b, y1), [nx, 0, nz], [(k + o) / s, y0 / s, (k + 2 * w) / s, y0 / s, (k + 2 * w) / s, y1 / s, k / s, y1 / s]);
    for (const [a, nx, nz] of [[hu, ux, uz], [-hu, -ux, -uz]]) this.quad(P(a, -hv, y0), P(a, hv, y0), P(a, hv, y1), P(a, -hv, y1), [nx, 0, nz], [k / s, y0 / s, (k + 2 * hv) / s, y0 / s, (k + 2 * hv) / s, y1 / s, k / s, y1 / s]);
    this.quad(P(-hu, -hv, y1), P(hu, -hv, y1), P(hu, hv, y1), P(-hu, hv, y1), [0, 1, 0], [0, 0, (2 * hu) / s, 0, (2 * hu) / s, (2 * hv) / s, 0, (2 * hv) / s]);
    if (bottom) this.quad(P(-hu, -hv, y0), P(hu, -hv, y0), P(hu, hv, y0), P(-hu, hv, y0), [0, -1, 0], [0, 0, (2 * hu) / s, 0, (2 * hu) / s, (2 * hv) / s, 0, (2 * hv) / s]);
  }
  /** Dikey dönel yüzey: [yarıçap, y] profili */
  lathe(x: number, z: number, prof: [number, number][], seg = 16, s = 5, a0 = 0, a1 = Math.PI * 2) {
    for (let k = 1; k < prof.length; k++) { const [r0, y0] = prof[k - 1], [r1, y1] = prof[k], dl = Math.hypot(r1 - r0, y1 - y0) || 1, ny = (r0 - r1) / dl, nr = (y1 - y0) / dl, R = Math.max(r0, r1);
      for (let i = 0; i < seg; i++) { const t0 = a0 + ((a1 - a0) * i) / seg, t1 = a0 + ((a1 - a0) * (i + 1)) / seg, S = Math.sin, C = Math.cos, N = (t: number): P3 => [S(t) * nr, ny, C(t) * nr], q = (r: number, y: number, t: number): P3 => [x + S(t) * r, y, z + C(t) * r];
        if (r1 < 1e-4) this.v3(q(r0, y0, t0), q(r0, y0, t1), [x, y1, z], N((t0 + t1) / 2), s); else this.quad(q(r0, y0, t0), q(r0, y0, t1), q(r1, y1, t1), q(r1, y1, t0), N((t0 + t1) / 2), [(t0 * R) / s, y0 / s, (t1 * R) / s, y0 / s, (t1 * R) / s, (y1 + (nr < 0.2 ? r1 : 0)) / s, (t0 * R) / s, (y1 + (nr < 0.2 ? r1 : 0)) / s], [N(t0), N(t1), N(t1), N(t0)]); } }
  }
  v3(a: P3, b: P3, c: P3, n: P3, s = 5) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0; for (const p of f ? [a, c, b] : [a, b, c]) this.v(p, n, (p[0] + p[2]) / s, p[1] / s); }
  get empty() { return !this.p.length; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); if (this.c) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}
/** Konuma göre 200 m'lik parçalar: görüş dışındakiler çizilmez */
export class Chunks { m = new Map<string, Buf>(); constructor(private color = false, private cell = 200) {}
  at(x: number, z: number) { const k = Math.floor(x / this.cell) + ',' + Math.floor(z / this.cell); let b = this.m.get(k); if (!b) this.m.set(k, (b = new Buf(this.color))); return b; }
  geos() { return [...this.m.values()].filter((b) => !b.empty).map((b) => b.geo()); }
}
/* ---------- kemerler ---------- */
/** tudor: dört merkezli basık kemer (yükselme 0,38 × açıklık) */
export type Arch = 'sivri' | 'yuvarlak' | 'düz' | 'tudor';
/** Örnek noktası: basık kemerde üzengi yakını sık örneklenir */
export const archU = (kind: Arch, t: number) => (kind === 'tudor' ? Math.sin((t * Math.PI) / 2) : t);
export interface Hole { c: number; w: number; y0?: number; h: number; kind: Arch }
/** Kemer eğrisi: u∈[-1,1], açıklık genişliği w; tepe 0'da, üzengide negatif */
export function archDrop(kind: Arch, w: number, u: number): number { const x = (Math.min(1, Math.abs(u)) * w) / 2; if (kind === 'düz') return 0; if (kind === 'tudor') { const v = Math.min(1, Math.abs(u)); return -0.38 * w * (1 - 0.6 * (1 - v) - 0.4 * Math.sqrt(1 - v * v * v * v)); } if (kind === 'yuvarlak') return Math.sqrt(Math.max(0, (w * w) / 4 - x * x)) - w / 2; const R = w * 0.78, c = R - w / 2, t = Math.sqrt(R * R - c * c); return Math.sqrt(Math.max(0, R * R - (x + c) * (x + c))) - t; }
export interface Frame { o: [number, number]; u: [number, number]; n: [number, number] }   // yüzün başlangıcı, yatay yönü ve dışa normali
/** Düz duvar yüzü: s0..s1, y0..y1(s); kemerli delikler, söve ve kemer içi (depth) ve istenirse arka yüz */
export function face(b: Buf, f: Frame, s0: number, s1: number, y0: number, y1: number | ((s: number) => number), holes: Hole[], depth = 0, back?: Buf, sc = 5, u0 = 0) {
  const top = typeof y1 === 'number' ? () => y1 : y1, n: P3 = [f.n[0], 0, f.n[1]], P = (s: number, y: number, d = 0): P3 => [f.o[0] + f.u[0] * s - f.n[0] * d, y, f.o[1] + f.u[1] * s - f.n[1] * d], U: P3 = [f.u[0], 0, f.u[1]], D: P3 = [-f.u[0], 0, -f.u[1]];
  const q = (a: number, c: number, ya: number, yc: number) => { const ta = top(a), tc = top(c); if (ta - ya < 0.002 && tc - yc < 0.002) return; b.quad(P(a, ya), P(c, yc), P(c, tc), P(a, ta), n, [(a + u0) / sc, ya / sc, (c + u0) / sc, yc / sc, (c + u0) / sc, tc / sc, (a + u0) / sc, ta / sc]); };
  let s = s0; const seg = (a: number, c: number) => { const k = typeof y1 === 'number' ? 1 : Math.max(1, Math.ceil((c - a) / (s1 - s0 > 30 ? 3 : 0.33))); for (let i = 0; i < k; i++) q(a + ((c - a) * i) / k, a + ((c - a) * (i + 1)) / k, y0, y0); };
  for (const h of [...holes].sort((a, c) => a.c - c.c)) { const l = h.c - h.w / 2, r = h.c + h.w / 2, b0 = h.y0 ?? y0, N = h.kind === 'düz' ? 1 : 12; if (l > s) seg(s, l);
    if (b0 > y0 + 0.01) { b.quad(P(l, y0), P(r, y0), P(r, b0), P(l, b0), n, [(l + u0) / sc, y0 / sc, (r + u0) / sc, y0 / sc, (r + u0) / sc, b0 / sc, (l + u0) / sc, b0 / sc]); if (depth) b.quad(P(l, b0), P(r, b0), P(r, b0, depth), P(l, b0, depth), [0, 1, 0], [0, 0, h.w / sc, 0, h.w / sc, depth / sc, 0, depth / sc]); }
    const U_ = (i: number) => archU(h.kind, (i / N) * 2 - 1), Y = (i: number) => b0 + h.h + archDrop(h.kind, h.w, U_(i));
    for (let i = 0; i < N; i++) { const a = h.c + (h.w * U_(i)) / 2, c = h.c + (h.w * U_(i + 1)) / 2, ya = Y(i), yc = Y(i + 1); q(a, c, ya, yc);
      if (depth) b.quad(P(a, ya), P(c, yc), P(c, yc, depth), P(a, ya, depth), [(yc - ya) * f.u[0], -(c - a), (yc - ya) * f.u[1]], [a / sc, 0, c / sc, 0, c / sc, depth / sc, a / sc, depth / sc]);
      if (back) back.quad(P(a, b0, depth), P(c, b0, depth), P(c, yc, depth), P(a, ya, depth), n, [i / N, 0, (i + 1) / N, 0, (i + 1) / N, (yc - b0) / h.h, i / N, (ya - b0) / h.h]); }
    if (depth) { const yl = Y(0), yr = Y(N); b.quad(P(l, b0), P(l, b0, depth), P(l, yl, depth), P(l, yl), U, [0, b0 / sc, depth / sc, b0 / sc, depth / sc, yl / sc, 0, yl / sc]); b.quad(P(r, b0), P(r, b0, depth), P(r, yr, depth), P(r, yr), D, [0, b0 / sc, depth / sc, b0 / sc, depth / sc, yr / sc, 0, yr / sc]); }
    s = r; }
  if (s < s1) seg(s, s1);
}
/** Kemer çevresinde silmeli çerçeve şeridi (kalınlık t, dışa çıkıntı e) */
export function archFrame(b: Buf, f: Frame, h: Hole, base: number, t: number, e: number, sc = 5) {
  const b0 = h.y0 ?? base, N = h.kind === 'düz' ? 1 : 14, P = (s: number, y: number, d: number): P3 => [f.o[0] + f.u[0] * s + f.n[0] * d, y, f.o[1] + f.u[1] * s + f.n[1] * d], n: P3 = [f.n[0], 0, f.n[1]], I: [number, number][] = [[-1, b0]], O: [number, number][] = [[-1, b0]];
  for (let i = 0; i <= N; i++) { const u = archU(h.kind, (i / N) * 2 - 1); I.push([u, b0 + h.h + archDrop(h.kind, h.w, u)]); O.push([u, b0 + h.h + t + archDrop(h.kind, h.w + 2 * t, u)]); } I.push([1, b0]); O.push([1, b0]);
  const pi = (i: number, d: number) => P(h.c + (I[i][0] * h.w) / 2, I[i][1], d), po = (i: number, d: number) => P(h.c + O[i][0] * (h.w / 2 + t), O[i][1], d);
  for (let i = 1; i < I.length; i++) { const L = (i * 0.5) / sc, M = ((i + 1) * 0.5) / sc; b.quad(pi(i - 1, e), pi(i, e), po(i, e), po(i - 1, e), n, [L, 0, M, 0, M, t / sc, L, t / sc]); const a = po(i - 1, 0), c = po(i, 0), g: P3 = [((a[0] + c[0]) / 2 - f.o[0] - f.u[0] * h.c) || 0, (a[1] + c[1]) / 2 - b0 - h.h * 0.5, ((a[2] + c[2]) / 2 - f.o[1] - f.u[1] * h.c) || 0]; b.quad(a, c, po(i, e), po(i - 1, e), g, [L, 0, M, 0, M, e / sc, L, e / sc]); }
}
export const noise = (x: number) => { const h = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };
