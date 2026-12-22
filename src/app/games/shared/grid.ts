/** Gerçek arazili oyunların ortak saf yardımcıları: gürültü ve yükseklik ızgarası (three.js'siz) */
export const sm = (a: number, b: number, t: number) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
/** Yumuşak iki boyutlu gürültü, −1…1 */
export function n2(x: number, z: number) { const h = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }, i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
export interface Grid { x0: number; z0: number; d: number; k: number; div: number; h: Int16Array }
/** arazi.json → ızgara; div: 1 metredeki birim (Kyzikos 20, Nemrut 10) */
export function dec(g: { x0: number; z0: number; d: number; k: number; h: string }, div = 20): Grid { const s = atob(g.h), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return { ...g, div, h: new Int16Array(b.buffer) }; }
export function sample(g: Grid, x: number, z: number) { const u = Math.max(0, Math.min(g.k - 1.001, (x - g.x0) / g.d)), v = Math.max(0, Math.min(g.k - 1.001, (z - g.z0) / g.d)), i = Math.floor(u), j = Math.floor(v), f = u - i, w = v - j, a = (p: number, q: number) => g.h[q * g.k + p] / g.div; return (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - w) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * w; }
