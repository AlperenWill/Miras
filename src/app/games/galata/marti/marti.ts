/**
 * Galata'nın martıları (saf; test edilir): gümüş martı (Larus michahellis) modeli ve uçuşu.
 * Model kodla kurulur: gövde halka halka örülür, kanat iki eklemlidir (omuz, bilek); çırpma köşe gölgelendiricisinde yapılır (Martilar.tsx).
 * Ölçüler türün tipik boyundan: gövde ≈ 0,6 m, kanat açıklığı ≈ 1,4 m.
 */
export interface Orgu { pos: number[]; renk: number[]; /** kanat: ±gövdeden uzaklık (m), gövdede 0 */ kanat: number[]; idx: number[] }
type P = [number, number, number];
const BEYAZ: P = [0.93, 0.93, 0.91], GRI: P = [0.5, 0.55, 0.6], SIYAH: P = [0.05, 0.05, 0.06], SARI: P = [0.93, 0.66, 0.1], KIRMIZI: P = [0.75, 0.1, 0.05], GOZ: P = [0.03, 0.03, 0.03];
/** Omuz ve bilek ekleminin gövde eksenine uzaklığı, yarım açıklık (m) */
export const OMUZ = 0.055, BILEK = 0.3, UC = 0.7;

const yeni = (): Orgu => ({ pos: [], renk: [], kanat: [], idx: [] });
const kose = (o: Orgu, p: P, c: P, k = 0) => { o.pos.push(...p); o.renk.push(...c); o.kanat.push(k); return o.kanat.length - 1; };
/** Halkalardan örülmüş gövde: z ileri; her halka merkez yüksekliği, yarıçaplar (x, y) */
function govde(o: Orgu, H: { z: number; y: number; rx: number; ry: number }[], renk: (z: number, a: number) => P, n = 12) {
  const s = o.kanat.length; H.forEach((h) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; kose(o, [Math.cos(a) * h.rx, h.y + Math.sin(a) * h.ry, h.z], renk(h.z, a)); } });
  for (let j = 0; j < H.length - 1; j++) for (let i = 0; i < n; i++) { const a = s + j * n + i, b = s + j * n + ((i + 1) % n), c = a + n, d = b + n; o.idx.push(a, b, c, b, d, c); }
}
function top(o: Orgu, m: P, r: number, c: P) { const s = o.kanat.length, k: P[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; for (const q of k) kose(o, [m[0] + q[0] * r, m[1] + q[1] * r, m[2] + q[2] * r], c); for (const [a, b, d] of [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]) o.idx.push(s + a, s + b, s + d); }
function ucgen(o: Orgu, a: P, b: P, c: P, r: P) { const s = o.kanat.length; for (const p of [a, b, c]) kose(o, p, r); o.idx.push(s, s + 1, s + 2); }

function ortak(o: Orgu, bas: { y: number; z: number }) {
  const g = (z: number, y: number, rx: number, ry: number) => ({ z, y, rx, ry }), { y: by, z: bz } = bas;
  govde(o, [g(-0.24, 0.005, 0.012, 0.008), g(-0.2, 0, 0.035, 0.024), g(-0.13, -0.006, 0.058, 0.045), g(-0.04, -0.014, 0.074, 0.066), g(0.05, -0.012, 0.074, 0.07), g(0.12, 0, 0.06, 0.062), g(0.12 + (bz - 0.12) * 0.55, by * 0.5, 0.043, 0.047), g(bz - 0.02, by, 0.04, 0.043), g(bz + 0.02, by + 0.006, 0.039, 0.042), g(bz + 0.052, by + 0.002, 0.027, 0.028), g(bz + 0.068, by - 0.003, 0.013, 0.014)],
    (z, a) => (Math.sin(a) > 0.45 && z < 0.09 && z > -0.17 ? GRI : BEYAZ));
  // gaga: ucu aşağı kıvrık, altında kırmızı benek
  govde(o, [g(bz + 0.06, by - 0.004, 0.011, 0.013), g(bz + 0.092, by - 0.007, 0.008, 0.012), g(bz + 0.108, by - 0.011, 0.006, 0.013), g(bz + 0.124, by - 0.021, 0.002, 0.004)], (z, a) => (z > bz + 0.09 && z < bz + 0.112 && Math.sin(a) < -0.3 ? KIRMIZI : SARI), 6);
  for (const s of [1, -1]) top(o, [s * 0.034, by + 0.014, bz + 0.03], 0.0075, GOZ);
}
function kuyruk(o: Orgu, yarim: number, L: number) {
  const n = 6, u: number[] = [], a: number[] = []; for (let i = 0; i <= n; i++) { const w = (i / n - 0.5) * 2 * yarim, d: P = [Math.sin(w) * L, 0.004 - Math.abs(w) * 0.012, -0.19 - Math.cos(w) * L]; u.push(kose(o, d, BEYAZ)); a.push(kose(o, [d[0], d[1] - 0.004, d[2]], BEYAZ)); }
  const cu = kose(o, [0, 0.014, -0.17], BEYAZ), ca = kose(o, [0, -0.012, -0.17], BEYAZ); for (let i = 0; i < n; i++) o.idx.push(cu, u[i + 1], u[i], ca, a[i], a[i + 1]);
}

/** Uçan martı: kanatlar açık, ayaklar gövdeye çekik */
export function ucanMarti(): Orgu {
  const o = yeni(); ortak(o, { y: 0.022, z: 0.215 }); kuyruk(o, 0.42, 0.13);
  // kanat planı: uzaklık, ön kenar z, veter (m), kalınlık
  const K = [[0.02, 0.085, 0.17, 0.02], [0.1, 0.1, 0.175, 0.018], [0.2, 0.128, 0.175, 0.014], [BILEK, 0.142, 0.165, 0.011], [0.4, 0.118, 0.145, 0.008], [0.5, 0.075, 0.118, 0.006], [0.6, 0.015, 0.085, 0.004], [0.66, -0.03, 0.055, 0.003], [UC, -0.075, 0.016, 0.002]], V = [0, 0.12, 0.4, 0.78, 1];
  for (const s of [1, -1]) for (const ust of [1, -1]) {
    const b = o.kanat.length; K.forEach(([x, on, vet, kal], i) => V.forEach((v) => {
      const kam = 0.35 * kal + 0.05 * vet * Math.sin(Math.PI * v), y = 0.03 + kam + ust * kal * Math.sin(Math.PI * Math.min(1, v * 1.15)) * 0.6, uc = x > 0.52, ayna = x > 0.64 && x < 0.68 && v > 0.2;
      kose(o, [s * x, y, on - v * vet], uc ? (ayna ? BEYAZ : ust > 0 || i > 6 ? SIYAH : [0.35, 0.36, 0.38]) : ust > 0 ? (v > 0.9 ? BEYAZ : GRI) : BEYAZ, s * x);
    }));
    for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < V.length - 1; j++) { const a = b + i * V.length + j, c = a + V.length; if (s * ust > 0) o.idx.push(a, c, a + 1, c, c + 1, a + 1); else o.idx.push(a, a + 1, c, c, a + 1, c + 1); }
  }
  for (const s of [1, -1]) ucgen(o, [s * 0.018, -0.05, -0.1], [s * 0.03, -0.045, -0.1], [s * 0.024, -0.018, -0.2], SARI);
  return o;
}
/** Konmuş martı: kanatlar sırtta katlı, uçları kuyruğu geçer; ayak tabanı y = 0 */
export function konmusMarti(): Orgu {
  const o = yeni(); ortak(o, { y: 0.115, z: 0.165 }); kuyruk(o, 0.16, 0.12);
  for (const s of [1, -1]) {
    const b = o.kanat.length, H = [[0.115, 0.012, 0.02, 0.012], [0.07, 0.052, 0.024, 0.044], [-0.02, 0.06, 0.022, 0.048], [-0.12, 0.044, 0.022, 0.035], [-0.2, 0.026, 0.026, 0.022], [-0.29, 0.004, 0.022, 0.009], [-0.35, -0.008, 0.02, 0.002]], n = 8;
    H.forEach(([z, x, y, r], q) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; kose(o, [s * (x + Math.cos(a) * 0.014 * (q > 4 ? 0.5 : 1)), y - 0.005 + Math.sin(a) * r, z], q > 4 ? SIYAH : q === 4 && Math.sin(a) < 0 ? BEYAZ : GRI); } });
    for (let j = 0; j < H.length - 1; j++) for (let i = 0; i < n; i++) { const a = b + j * n + i, c = b + j * n + ((i + 1) % n); if (s > 0) o.idx.push(a, c, a + n, c, c + n, a + n); else o.idx.push(a, a + n, c, c, a + n, c + n); }
    // bacak ve perdeli ayak
    govdeBacak(o, s * 0.028, -0.01); ucgen(o, [s * 0.028, -0.168, -0.022], [s * 0.028 + 0.026, -0.17, 0.045], [s * 0.028 - 0.026, -0.17, 0.045], SARI); ucgen(o, [s * 0.028, -0.166, -0.022], [s * 0.028 - 0.026, -0.168, 0.045], [s * 0.028 + 0.026, -0.168, 0.045], SARI);
  }
  for (let i = 1; i < o.pos.length; i += 3) o.pos[i] += 0.17;
  return o;
}
function govdeBacak(o: Orgu, x: number, z: number) { const b = o.kanat.length, n = 5; for (const y of [-0.05, -0.17]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; kose(o, [x + Math.cos(a) * 0.005, y, z + Math.sin(a) * 0.005], SARI); } for (let i = 0; i < n; i++) { const a = b + i, c = b + ((i + 1) % n); o.idx.push(a, c, a + n, c, c + n, a + n); } }

/* ---------- uçuş ---------- */
export interface Ucus { /** halka merkezi ve yarıçapı */ cx: number; cz: number; R: number; y: number; hiz: number; faz: number; yon: 1 | -1 }
export interface Poz { x: number; y: number; z: number; yaw: number; yatis: number; yunus: number; /** çırpma genliği 0–1 */ cirp: number }
/** Yavaşça gezinen halkada süzülüş; ara ara birkaç kanat çırpışı */
export function ucusta(u: Ucus, t: number, o: Poz): Poz {
  const yer = (q: number) => { const a = u.faz + (q * u.hiz * u.yon) / u.R, R = u.R * (1 + 0.16 * Math.sin(q * 0.13 + u.faz * 3)); return [u.cx + Math.cos(a) * R + 4 * Math.sin(q * 0.07 + u.faz), u.y + 2.6 * Math.sin(q * 0.21 + u.faz * 2) + 1.1 * Math.sin(q * 0.53 + u.faz), u.cz + Math.sin(a) * R + 4 * Math.cos(q * 0.09 + u.faz * 2)]; };
  const [x, y, z] = yer(t), [x1, y1, z1] = yer(t + 0.2), dx = x1 - x, dz = z1 - z, D = Math.hypot(dx, dz) || 1;
  o.x = x; o.y = y; o.z = z; o.yaw = Math.atan2(dx, dz); o.yunus = Math.atan2(y1 - y, D); o.yatis = -u.yon * Math.min(0.55, ((u.hiz * u.hiz) / (9.8 * u.R)) * 1.3 + 0.06);
  const d = ((t + u.faz * 5) % 7.3) / 7.3, tirman = Math.max(0, (y1 - y) / 0.2); o.cirp = Math.min(1, Math.max(tirman * 0.9, d < 0.34 ? Math.sin((d / 0.34) * Math.PI) : 0)); return o;
}

/** Meydanda kondukları yerler: hiçbir yayanın yolundan geçmez (test edilir) */
export const KONAK: [number, number][] = [[12.7, 15.5], [13.5, 14.6], [15.6, 12.5]];
