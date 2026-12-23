/**
 * Yürüme haritası olmayan oyunlar için: oyuncunun başlangıcından adım adım yayılıp yürünebilir yerleri bulur (saf; test edilir).
 * `adim` oyunun kendi çarpışmasıdır: p'den q'ya geçilebiliyorsa varılan zemini, geçilemiyorsa null verir. Karelere bölünerek çalışır.
 */
import type { Ag } from '../yer/ziyaretci';

type P3 = [x: number, z: number, y: number];
export type Adim = (p: P3, x: number, z: number) => number | null;
const YON = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export class Yayilim implements Ag {
  private h = new Map<string, { i: number; j: number; y: number }>(); private q: { i: number; j: number; y: number }[] = []; private n = 0; private kenar = new Map<string, boolean>();
  constructor(readonly bas: P3, private adim: Adim, private s = 0.8, private R = 34, private enCok = 2600) { const c = { i: 0, j: 0, y: bas[2] }; this.h.set('0,0', c); this.q.push(c); }
  get boyut() { return this.h.size; }
  private p(c: { i: number; j: number; y: number }): P3 { return [this.bas[0] + c.i * this.s, this.bas[1] + c.j * this.s, c.y]; }
  /** Süre dolana dek yayıl; bitince true */
  ilerle(devam: () => boolean): boolean {
    while (this.n < this.q.length && this.h.size < this.enCok) {
      if (!devam()) return false; const c = this.q[this.n++], P = this.p(c);
      for (let k = 0; k < 4; k++) { const i = c.i + YON[k][0], j = c.j + YON[k][1], id = `${i},${j}`; if (this.h.has(id) || Math.hypot(i, j) * this.s > this.R) continue; const y = this.adim(P, this.bas[0] + i * this.s, this.bas[1] + j * this.s); if (y === null) continue; const v = { i, j, y }; this.h.set(id, v); this.q.push(v); }
    }
    return true;
  }
  private hucre(x: number, z: number) { return this.h.get(`${Math.round((x - this.bas[0]) / this.s)},${Math.round((z - this.bas[1]) / this.s)}`); }
  at(x: number, z: number, y: number, tol = 0.6) { const c = this.hucre(x, z); return c && Math.abs(c.y - y) < tol ? c.y : null; }
  yakin(x: number, z: number, y: number, R = 4, tol = 3): P3 | null { let e = R, o: P3 | null = null; for (const c of this.h.values()) { const P = this.p(c), d = Math.hypot(P[0] - x, P[1] - z); if (d < e && Math.abs(c.y - y) < tol) { e = d; o = P; } } return o; }
  private gecer(a: { i: number; j: number; y: number }, b: { i: number; j: number; y: number }) { const id = `${a.i},${a.j},${b.i},${b.j}`; let g = this.kenar.get(id); if (g === undefined) { const B = this.p(b), y = this.adim(this.p(a), B[0], B[1]); g = y !== null && Math.abs(y - b.y) < 0.7; this.kenar.set(id, g); } return g; }
  /** Düz çizgide oyunun çarpışmasına takılmadan gidilir mi */
  acik(a: P3, b: P3) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / this.s)); let P = a; for (let i = 1; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n, y = this.adim(P, x, z); if (y === null) return false; P = [x, z, y]; } return true; }
  yol(a: P3, b: P3): P3[] | null {
    const A = this.hucre(a[0], a[1]), B = this.hucre(b[0], b[1]); if (!A || !B) return null;
    type C = typeof A; const g = new Map<C, number>([[A, 0]]), once = new Map<C, C>(), acik: C[] = [A], kapali = new Set<C>(), f = (c: C) => g.get(c)! + Math.hypot(c.i - B.i, c.j - B.j);
    while (acik.length) {
      let e = 0; for (let i = 1; i < acik.length; i++) if (f(acik[i]) < f(acik[e])) e = i; const c = acik.splice(e, 1)[0]; if (kapali.has(c)) continue; kapali.add(c);
      if (c === B) { const o = [this.p(c)]; for (let k: C | undefined = c; (k = once.get(k!)); ) o.push(this.p(k)); return o.reverse(); }
      for (const [di, dj] of YON) { const v = this.h.get(`${c.i + di},${c.j + dj}`); if (!v || kapali.has(v)) continue; const d = g.get(c)! + Math.hypot(di, dj); if (d >= (g.get(v) ?? Infinity) || !this.gecer(c, v)) continue; g.set(v, d); once.set(v, c); acik.push(v); }
    }
    return null;
  }
}
