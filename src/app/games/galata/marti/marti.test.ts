import { describe, expect, it } from 'vitest';
import { KONAK, UC, konmusMarti, ucanMarti, ucusta, type Poz } from './marti';
import { TOWER } from '../dungeon';
import { kalabalik, konum, yeniDurum } from '../insan/plan';

describe('martı', () => {
  it('modeller geçerli: dizinler sınırda, ölçüler türe uygun, iki yanı simetrik', () => {
    for (const o of [ucanMarti(), konmusMarti()]) {
      const n = o.pos.length / 3; expect(o.renk.length).toBe(n * 3); expect(o.kanat.length).toBe(n); expect(Math.max(...o.idx)).toBeLessThan(n); expect(o.pos.every(Number.isFinite)).toBe(true); expect(o.idx.length / 3).toBeLessThan(1200);
      const x = o.pos.filter((_, i) => i % 3 === 0), z = o.pos.filter((_, i) => i % 3 === 2); expect(Math.max(...x)).toBeCloseTo(-Math.min(...x), 2); const boy = Math.max(...z) - Math.min(...z); expect(boy).toBeGreaterThan(0.5); expect(boy).toBeLessThan(0.75);
    }
    expect(Math.max(...ucanMarti().kanat)).toBe(UC); expect(Math.min(...konmusMarti().pos.filter((_, i) => i % 3 === 1))).toBeGreaterThan(-0.01);
  });
  it('uçuş sürekli ve kulenin dışında', () => {
    for (const [R, y, faz] of [[17, 25, 0], [17.5, 27, 2], [24, 52, 5]]) { const u = { cx: 0, cz: 0, R, y, hiz: 8, faz, yon: 1 as const }; let a = { ...ucusta(u, 0, {} as Poz) }; for (let t = 0.05; t < 300; t += 0.05) { const b = { ...ucusta(u, t, {} as Poz) }; expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeLessThan(0.9); expect(Math.hypot(b.x, b.z)).toBeGreaterThan(TOWER.outerR + 1); expect(b.y).toBeGreaterThan(15); a = b; } }
  });
  it('meydana konanlar kimsenin ayağının altında değil', () => {
    const o = yeniDurum(); for (const k of kalabalik()) for (let t = 0; t < 300; t += 0.4) { konum(k, t, o); for (const [x, z] of KONAK) if (Math.hypot(o.x - x, o.z - z) < 0.9) throw new Error(`${x},${z} t=${t.toFixed(1)}`); }
  });
});
