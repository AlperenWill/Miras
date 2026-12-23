/** Mermer dokularının saf hesabı (three.js yok): hem ayrı iş parçacığında (mermerIsci.ts) hem doğrudan çalışır */
function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const T = Math.PI * 2;
function toNormal(h: Float32Array, n: number, k: number) {
  const out = new Uint8ClampedArray(n * n * 4), H = (x: number, y: number) => h[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * k, dy = (H(x, y + 1) - H(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
export const PAL = {
  verd: { base: [86, 102, 94], vein: [178, 188, 178], dark: [44, 56, 50], seed: 3, f: 5 },
  porphyry: { base: [92, 34, 52], vein: [196, 160, 170], dark: [48, 14, 28], seed: 7, f: 9 },
  white: { base: [226, 222, 214], vein: [128, 134, 146], dark: [196, 192, 186], seed: 11, f: 4 },
  floor: { base: [198, 192, 180], vein: [120, 126, 140], dark: [170, 164, 152], seed: 13, f: 3 },
} as const;
export type Mermer = keyof typeof PAL;
export interface MermerVeri { col: Uint8ClampedArray; nor: Uint8ClampedArray; rgh: Uint8ClampedArray }
export function mermerHesapla(kind: Mermer, n: number): MermerVeri {
  const p = PAL[kind], r = rng(p.seed), col = new Uint8ClampedArray(n * n * 4), hei = new Float32Array(n * n), rgh = new Uint8ClampedArray(n * n * 4);
  const ph = Array.from({ length: 6 }, () => r() * T);
  // dikişsiz değer gürültüsü (periyot = ızgara boyu): düzgün sinüslerin verdiği "eş yükselti çizgisi" görünümünü kırar
  const grids = [4, 8, 16, 32, 64].map((g) => ({ g, v: Float32Array.from({ length: g * g }, () => r() * 2 - 1) }));
  const vnoise = (gr: { g: number; v: Float32Array }, fx: number, fy: number) => {
    const X = fx * gr.g, Y = fy * gr.g, x0 = Math.floor(X), y0 = Math.floor(Y), tx = X - x0, ty = Y - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const at = (a: number, b: number) => gr.v[((b % gr.g) + gr.g) % gr.g * gr.g + ((a % gr.g) + gr.g) % gr.g];
    return (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy;
  };
  const turb = (fx: number, fy: number) => grids.reduce((acc, gr, k) => acc + Math.abs(vnoise(gr, fx, fy)) / (1 << k), 0);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x / n) * T, v = (y / n) * T;
    // türbülans: tam sayı frekanslı sinüslerle bozulmuş damar alanı (dikişsiz)
    const w = Math.sin(u * 2 + ph[0]) * 1.3 + Math.sin(v * 3 + ph[1]) * 1.1 + Math.sin((u + v) * 4 + ph[2]) * 0.6 + Math.sin(u * 7 - v * 5 + ph[3]) * 0.35;
    const tb = turb(x / n, y / n), fade = 0.35 + 0.65 * Math.max(0, vnoise(grids[0], y / n + 0.37, x / n + 0.11) + 0.5);
    let vein = Math.abs(Math.sin(u * p.f + v * 2 + w * 0.9 + tb * 5.5)); vein = Math.pow(1 - vein, kind === 'porphyry' ? 2 : 9) * (kind === 'porphyry' ? 1 : fade);
    const blot = Math.sin(u * 3 + w) * Math.sin(v * 2 - w * 0.7) * 0.5 + 0.5;
    const speck = kind === 'porphyry' ? (r() < 0.06 ? 1 : 0) : 0, g = (r() - 0.5) * 10, i = (y * n + x) * 4;
    for (let c = 0; c < 3; c++) {
      let val = p.base[c] + (p.dark[c] - p.base[c]) * blot * 0.6; val += (p.vein[c] - val) * Math.min(1, vein * 0.9 + speck * 0.8); col[i + c] = val + g;
    }
    col[i + 3] = 255; hei[y * n + x] = vein * 0.35 + blot * 0.1;
    // pürüzlülük haritası (G kanalı, çarpan): damarlar ve aşınmış lekeler daha mat, cilalı alan parlak → ışık yüzeyde düzensiz kırılır
    rgh[i + 1] = Math.max(0.45, Math.min(1, 0.62 + vein * 0.3 + (blot - 0.5) * 0.25 + g * 0.01)) * 255; rgh[i + 3] = 255;
  }
  return { col, nor: toNormal(hei, n, 1.2), rgh };
}
