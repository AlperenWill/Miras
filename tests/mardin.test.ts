import { describe, expect, it } from 'vitest';
import { BLOCKS, BOUNDS, COURT, DAMS, FLOORS, SPOTS, START, Y, damAt, floorAt, hazeFar, move, nearestSpot, yOf, type V3 } from '../src/app/games/mardin/site';

/** Oyuncunun gerçekten yürüyebildiği yerler: başlangıçtan 0,2 m adımlarla, kat bilgisiyle */
const CELL = 0.2, key = (x: number, y: number, z: number) => `${Math.round(x / CELL)},${Math.round(z / CELL)},${Math.round(y * 2)}`;
const seen = new Map<string, V3>();
{ const s: V3 = [Math.round(START.at[0] / CELL) * CELL, START.at[1], Math.round(START.at[2] / CELL) * CELL], q: V3[] = [s]; seen.set(key(...s), s);
  while (q.length) { const [x, y, z] = q.pop()!; for (const [dx, dz] of [[CELL, 0], [-CELL, 0], [0, CELL], [0, -CELL]]) { const f = floorAt(x + dx, z + dz, y); if (f === null) continue; const p: V3 = [x + dx, f, z + dz], k = key(...p); if (!seen.has(k)) { seen.set(k, p); q.push(p); } } } }
const R = [...seen.values()];
const reach = (x: number, z: number, y: number, r = 0.5) => R.some((p) => Math.hypot(p[0] - x, p[2] - z) < r && Math.abs(p[1] - y) < 0.4);

describe('Mardin / Zinciriye', () => {
  it('başlangıçtan her odaya, kata ve dama yürünür', () => { for (const f of FLOORS) { const x = (f.x0 + f.x1) / 2, z = (f.z0 + f.z1) / 2, w = Math.max(f.x1 - f.x0, f.z1 - f.z0) / 2; expect(R.some((p) => p[0] >= f.x0 && p[0] <= f.x1 && p[2] >= f.z0 && p[2] <= f.z1 && Math.abs(p[1] - yOf(f, p[0], p[2])) < 0.05), `${f.id} ${x},${z} ${w}`).toBe(true); } });
  it('her durağın yanına varılır ve durak bulunur', () => { for (const s of SPOTS) { expect(reach(s.at[0], s.at[2], s.at[1]), s.id).toBe(true); expect(nearestSpot(s.at[0], s.at[2], s.at[1])?.id).toBe(s.id); } });
  it('beş kademe de sayılır', () => { const d = new Set(R.map((p) => damAt(p[0], p[2], p[1]))); DAMS.forEach((_, i) => expect(d.has(i + 1), `kademe ${i + 1}`).toBe(true)); });
  it('kütlelerin içine girilmez, sınırdan çıkılmaz', () => { expect(R.filter((p) => !(p[0] > BOUNDS.x0 && p[0] < BOUNDS.x1 && p[2] > BOUNDS.z0 && p[2] < BOUNDS.z1) || BLOCKS.some((b) => p[0] > b.x0 && p[0] < b.x1 && p[2] > b.z0 && p[2] < b.z1 && p[1] >= b.y0 - 0.1 && p[1] < b.y1 - 0.1))).toEqual([]); });
  it('damdan avluya düşülmez; katlar karışmaz', () => {
    let p: V3 = [0, Y.ust, -7]; for (let i = 0; i < 100; i++) p = move(p, 0, 0.2); expect(p[1]).toBe(Y.ust); expect(p[2]).toBeLessThan(COURT.z0);
    p = [0, 0, 4]; for (let i = 0; i < 100; i++) p = move(p, 0, 0.2); expect(p[1]).toBe(0); expect(p[2]).toBeLessThan(10);
  });
  it('adım adım yükseklik sıçramaz', () => { const d = R.flatMap((p) => [[0.2, 0], [0, 0.2]].map(([dx, dz]) => Math.abs((floorAt(p[0] + dx, p[2] + dz, p[1]) ?? p[1]) - p[1]))); expect(d.reduce((a, b) => Math.max(a, b), 0)).toBeLessThan(0.56); });
  it('duraklar kaynaklı; pus yükseldikçe açılır', () => { for (const s of SPOTS) expect(s.source.url).toMatch(/^https:\/\//); expect(hazeFar(Y.dam)).toBeGreaterThan(hazeFar(Y.cadde) * 3); });
});
