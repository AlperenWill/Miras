import { describe, expect, it } from 'vitest';
import { AMFI, AMFI_START, AREA, BLOCKS, CAPITAL, GAL, KILN, LENS_TARGETS, PATCH, PIERS, POD, SPOTS, START, VENTS, groundY, inGallery, lensTargetsAt, lensY, sample, ORTA, terrainY, walkable, yerOf, type V2 } from '../src/app/games/kyzikos/site';

function reach(from: V2) {
  const B = AREA[yerOf(from[0])], cell = 0.5, nx = Math.round((B.x1 - B.x0) / cell) + 1, nz = Math.round((B.z1 - B.z0) / cell) + 1, seen = new Uint8Array(nx * nz);
  const idx = (x: number, z: number) => Math.round((z - B.z0) / cell) * nx + Math.round((x - B.x0) / cell), q = [idx(...from)]; seen[q[0]] = 1;
  while (q.length) { const c = q.pop()!, i = c % nx, j = (c - i) / nx; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const k = b * nx + a; if (seen[k] || !walkable(B.x0 + a * cell, B.z0 + b * cell)) continue; seen[k] = 1; q.push(k); } }
  return { has: (x: number, z: number) => seen[idx(x, z)] === 1, each: (f: (x: number, z: number) => void) => { for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (seen[j * nx + i]) f(B.x0 + i * cell, B.z0 + j * cell); } };
}
const R = { tapinak: reach(START.at), amfi: reach(AMFI_START.at) };
describe('Kyzikos Antik Kenti', () => {
  it('9 durağın hepsine kendi başlangıcından yürünür', () => {
    expect(SPOTS).toHaveLength(9);
    for (const s of SPOTS) expect(R[yerOf(s.at[0])].has(...s.at), s.id).toBe(true);
  });
  it('ölçüler kaynaktaki gibi: podyum 116 m, 15 havalandırma boşluğu, amfiteatr 155 × 180 m ve ~1,6 km uzakta', () => {
    expect(POD.x1 - POD.x0).toBe(116); expect(VENTS).toHaveLength(15); expect([AMFI.a * 2, AMFI.b * 2]).toEqual([155, 180]);
    for (const v of VENTS) expect(Math.abs(v)).toBeLessThan(56);
    expect(Math.hypot(AMFI.c[0], AMFI.c[1] + 31)).toBeGreaterThan(1500);
  });
  it('başlık, kuyu, bloklar, ayaklar ve doğu duvarı geçilmez; galeri ağzı açıktır', () => {
    for (const c of [CAPITAL.c, KILN.c, ...BLOCKS.map((b) => [b.x, b.z] as V2), ...PIERS.map((p) => [p.x, p.z] as V2)]) expect(walkable(...c)).toBe(false);
    expect(walkable(58, -11)).toBe(false); expect(walkable(58, -7.8)).toBe(true); expect(inGallery(20, -7.8)).toBe(true);
    for (const g of GAL) expect(R.tapinak.has(g.x1 - 4, (g.z0 + g.z1) / 2)).toBe(true);
  });
  it('yürünen yerde yükseklik sıçramaz', () => {
    for (const y of ['tapinak', 'amfi'] as const) R[y].each((x, z) => { for (const [a, b] of [[0.5, 0], [0, 0.5]]) if (R[y].has(x + a, z + b)) expect(Math.abs(groundY(x + a, z + b) - groundY(x, z)), `${x},${z}`).toBeLessThan(0.65); });
  });
  it('ayrıntılı zeminin kenarı çevredeki araziyle birleşir', () => {
    for (const p of Object.values(PATCH)) for (let t = 0; t <= 1; t += 0.05) for (const [x, z] of [[p.x0 + (p.x1 - p.x0) * t, p.z0 + 1e-6], [p.x0 + 1e-6, p.z0 + (p.z1 - p.z0) * t]]) expect(Math.abs(terrainY(x, z) - sample(ORTA, x, z))).toBeLessThan(0.02);
  });
  it('duraklar kaynaklı ve ayrık; iki eski hâl de görülebilir, galeride görülmez', () => {
    for (const s of SPOTS) expect(s.source.url).toMatch(/^https:\/\//);
    for (const a of SPOTS) for (const b of SPOTS) if (a !== b) expect(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]), `${a.id}-${b.id}`).toBeGreaterThan(5);
    expect([...lensTargetsAt(...START.at), ...lensTargetsAt(...AMFI_START.at)].sort()).toEqual(LENS_TARGETS.map((t) => t.id).sort());
    expect(lensTargetsAt(20, -7.8)).toEqual([]); expect(lensY(0, -30)).toBeCloseTo(4.05, 5);
  });
});
