/**
 * Yürüme haritası (scripts/blender/yer_pisir.py çıktısı; saf, test edilir).
 * Modelin üstünde başlangıçtan yayılarak bulunan, oyuncunun sığdığı yerler: ızgara hücresi başına en çok `k` kat yükseklik (cm).
 * Oyuncunun yarıçapı haritada düşülmüştür; bu yüzden oyunda yalnız "bu hücre var mı" diye bakılır.
 */
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';

const YOK = -32768;
/** Duvara değince en yakın açık yöne kayar */
const KAYMA = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4];
export interface NavBas { x0: number; z0: number; w: number; h: number; s: number; k: number }
export class Nav {
  readonly b: NavBas; private d: Int16Array;
  constructor(gz: Uint8Array) {
    const u = gunzipSync(gz), n = new DataView(u.buffer, u.byteOffset).getUint32(0, true); this.b = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))) as NavBas; this.d = new Int16Array(u.slice(4 + n).buffer);
  }
  private hucre(i: number, j: number, y: number, tol: number): number | null {
    const { w, h, k } = this.b; if (i < 0 || j < 0 || i >= w || j >= h) return null; let e = tol, o: number | null = null;
    for (let q = 0; q < k; q++) { const v = this.d[(q * h + j) * w + i]; if (v === YOK) continue; const f = Math.abs(v / 100 - y); if (f < e) { e = f; o = v / 100; } }
    return o;
  }
  /** (x, z) noktasında y'ye en yakın zemin; yoksa null */
  at(x: number, z: number, y: number, tol = 0.6): number | null { const { x0, z0, s } = this.b; return this.hucre(Math.floor((x - x0) / s), Math.floor((z - z0) / s), y, tol); }
  /** Komşu hücrelerle yumuşatılmış zemin */
  zemin(x: number, z: number, y: number): number | null {
    const m = this.at(x, z, y); if (m === null) return null; const { x0, z0, s } = this.b, u = (x - x0) / s - 0.5, v = (z - z0) / s - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; let t = 0, g = 0;
    for (const [di, dj, w] of [[0, 0, (1 - a) * (1 - b)], [1, 0, a * (1 - b)], [0, 1, (1 - a) * b], [1, 1, a * b]]) { const q = this.hucre(i + di, j + dj, m, 0.5); if (q !== null) { t += q * w; g += w; } }
    return g > 0.01 ? t / g : m;
  }
  slide(x: number, z: number, y: number, dx: number, dz: number): [number, number, number] {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1)), a = dx / n, b = dz / n;
    for (let i = 0; i < n; i++) for (const k of KAYMA) { const c = Math.cos(k), s = Math.sin(k), u = x + (a * c - b * s) * c, v = z + (a * s + b * c) * c, h = this.at(u, v, y); if (h !== null) { x = u; z = v; y = h; break; } }
    return [x, z, y];
  }
  /** En yakın yürünebilir nokta (y verilirse o kata yakın) */
  yakin(x: number, z: number, y: number, R = 4, tol = 3): [number, number, number] | null {
    const { s } = this.b; let e = Infinity, o: [number, number, number] | null = null;
    for (let i = -Math.ceil(R / s); i * s <= R; i++) for (let j = -Math.ceil(R / s); j * s <= R; j++) { const d = Math.hypot(i, j) * s; if (d > R || d >= e) continue; const h = this.at(x + i * s, z + j * s, y, tol); if (h !== null) { e = d; o = [x + i * s, z + j * s, h]; } }
    return o;
  }
  /** Kaba ızgarada en kısa yol: ziyaretçilerin yürüyüşü için. Bulunamazsa null */
  yol(a: [number, number, number], b: [number, number, number], adim = 4): [number, number, number][] | null {
    const s = this.b.s * adim, key = (i: number, j: number, y: number) => `${i},${j},${Math.round(y / 2)}`, q: { i: number; j: number; y: number; p: number }[] = [{ i: 0, j: 0, y: a[2], p: -1 }], g = new Set([key(0, 0, a[2])]), hi = Math.round((b[0] - a[0]) / s), hj = Math.round((b[1] - a[1]) / s);
    for (let n = 0; n < q.length && n < 26000; n++) {
      const c = q[n]; if (Math.abs(c.i - hi) <= 1 && Math.abs(c.j - hj) <= 1 && Math.abs(c.y - b[2]) < 1.5) { const o: [number, number, number][] = []; for (let k = n; k >= 0; k = q[k].p) o.push([a[0] + q[k].i * s, a[1] + q[k].j * s, q[k].y]); return o.reverse(); }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        let y: number | null = c.y; for (let t = 1; t <= adim && y !== null; t++) y = this.at(a[0] + (c.i + (di * t) / adim) * s, a[1] + (c.j + (dj * t) / adim) * s, y, 0.5);
        if (y === null) continue; const k = key(c.i + di, c.j + dj, y); if (!g.has(k)) { g.add(k); q.push({ i: c.i + di, j: c.j + dj, y, p: n }); }
      }
    }
    return null;
  }
}
