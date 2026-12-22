import { describe, expect, it } from 'vitest';
import { BOUNDS, CHURCH, LANDING_Y, SPOTS, START, VALLEY_Y, churchXZ, floorAt, groundY, slide, terrainY, walkable, type V2 } from '../src/app/games/sumela/site';

const cell = 0.25, nx = Math.round((BOUNDS.x1 - BOUNDS.x0) / cell) + 1, nz = Math.round((BOUNDS.z1 - BOUNDS.z0) / cell) + 1;
const idx = (x: number, z: number) => Math.round((z - BOUNDS.z0) / cell) * nx + Math.round((x - BOUNDS.x0) / cell);
const seen = (() => {
  const s = new Uint8Array(nx * nz), q = [idx(START.at[0], START.at[1])]; s[q[0]] = 1;
  while (q.length) { const c = q.pop()!, i = c % nx, j = (c - i) / nx;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const k = b * nx + a; if (s[k] || !walkable(BOUNDS.x0 + a * cell, BOUNDS.z0 + b * cell)) continue; s[k] = 1; q.push(k); } }
  return s;
})();
describe('Sümela Manastırı', () => {
  it('başlangıçtan 8 durağın hepsine kesintisiz yürünür (kilisenin içi dahil)', () => {
    expect(walkable(START.at[0], START.at[1])).toBe(true); expect(SPOTS).toHaveLength(8);
    for (const s of SPOTS) expect(seen[idx(s.at[0], s.at[1])], s.id).toBe(1);
  });
  it('kapıdan sonra avluya inilir; kilise setin üstünde; vadi derin', () => {
    expect(floorAt(-27, 24)).toBe(LANDING_Y); expect(groundY(-11, 6)).toBe(0); const [x, z] = churchXZ(5, -4); expect(floorAt(x, z)).toBe(CHURCH.floor);
    expect(terrainY(0, 380)).toBeLessThan(-200); expect(VALLEY_Y).toBeLessThan(-200);
  });
  it('merdivenler yumuşak: 0,25 m adımda 0,35 m\'den fazla sıçrama yok', () => {
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; if (!seen[k]) continue; const x = BOUNDS.x0 + i * cell, z = BOUNDS.z0 + j * cell, y = floorAt(x, z)!;
      if (seen[k + 1]) expect(Math.abs(floorAt(x + cell, z)! - y), `${x},${z}`).toBeLessThan(0.35); if (seen[k + nx]) expect(Math.abs(floorAt(x, z + cell)! - y), `${x},${z}`).toBeLessThan(0.35); }
  });
  it('yamaç patikanın ve merdivenin üstüne taşmaz', () => {
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (!seen[j * nx + i]) continue; const x = BOUNDS.x0 + i * cell, z = BOUNDS.z0 + j * cell; expect(terrainY(x, z), `${x},${z}`).toBeLessThan(floorAt(x, z)! + 0.05); }
  });
  it('duraklar kaynaklı', () => { for (const s of SPOTS) expect(s.source.url).toMatch(/^https:\/\//); });
  it('kapının köşesine sürten oyuncu takılmadan kiliseye varır', () => {
    expect(walkable(-30.9, 22.7)).toBe(false); let p: V2 = [-30.9, 22.95];
    for (const w of [[-27.2, 19.7], [-22.2, 11.6], [-17, 10.9], [-13.5, 8.2], [-10.5, 5], [-12.6, 1.2], [-14.6, -2.2]]) {
      for (let i = 0; i < 400 && Math.hypot(w[0] - p[0], w[1] - p[1]) > 0.4; i++) { const l = Math.hypot(w[0] - p[0], w[1] - p[1]); p = slide(p, ((w[0] - p[0]) / l) * 0.1, ((w[1] - p[1]) / l) * 0.1); }
      expect(Math.hypot(w[0] - p[0], w[1] - p[1]), `hedef ${w}`).toBeLessThan(0.6);
    }
  });
});
