import { describe, expect, it } from 'vitest';
import { ALAN, BOUNDS, CIZGI, CUTS, KAPI, PERIODS, RAMPALAR, SARAY, SILO, SPOTS, START, TABAN, canDig, duvarlar, groundY, natural, nearestCut, nearestSpot, orderOk, slide, type V2 } from '../src/app/games/oylum/site';

/** Oyundaki yürüyüşle aynı kural: slide ile yayılma. Önce bütün höyük kaba, sonra kazı alanı ince adımla. */
function yay(from: V2, c: number, B: typeof BOUNDS) {
  const nx = Math.round((B.x1 - B.x0) / c) + 1, seen = new Set<number>(), idx = (x: number, z: number) => Math.round((z - B.z0) / c) * nx + Math.round((x - B.x0) / c), snap = (v: number, o: number) => o + Math.round((v - o) / c) * c;
  const q: V2[] = [[snap(from[0], B.x0), snap(from[1], B.z0)]]; seen.add(idx(...q[0])); const n = Math.max(2, Math.round(c / 0.25));
  while (q.length) { const p = q.pop()!; for (const [dx, dz] of [[c, 0], [-c, 0], [0, c], [0, -c]]) { const x = p[0] + dx, z = p[1] + dz; if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1 || seen.has(idx(x, z))) continue; let r = p; for (let i = 0; i < n; i++) r = slide(r, dx / n, dz / n); if (Math.hypot(r[0] - x, r[1] - z) > 0.01) continue; seen.add(idx(x, z)); q.push([x, z]); } }
  return (x: number, z: number) => seen.has(idx(x, z));
}
const DIS: V2 = [-39, -36], KB = { x0: ALAN.x0, x1: ALAN.x1 + 4, z0: ALAN.z0 - 4, z1: ALAN.z1 + 2 };
function reach() { const kaba = yay(START.at, 3, BOUNDS), ince = yay(DIS, 0.5, KB); if (!kaba(...DIS)) throw new Error('kazı alanının kuzeyine varılamıyor'); return (x: number, z: number) => (x > KB.x0 && x < KB.x1 && z > KB.z0 && z < KB.z1 ? ince(x, z) : kaba(x, z)); }
describe('Oylum Höyük — Katman Katman', () => {
  const r = reach();
  it('kapıdan durakların ve dört katmanın önüne yürünür', () => {
    for (const s of SPOTS) { expect(r(...s.at), s.id).toBe(true); expect(nearestSpot(...s.at)?.id).toBe(s.id); }
    for (const c of CUTS) { expect(r(...c.at), `katman ${c.k}`).toBe(true); expect(nearestCut(...c.at)?.k).toBe(c.k); }
  });
  it('höyüğün boyu ve yüksekliği gerçeğe yakın; iki doruk arasında boyun', () => {
    const xs = CIZGI.map((p) => p[0]), zs = CIZGI.map((p) => p[1]); expect(Math.max(...zs) - Math.min(...zs)).toBeGreaterThan(320); expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(240);
    let t = -99; for (let x = -100; x < 110; x += 4) for (let z = -150; z < 130; z += 4) t = Math.max(t, natural(x, z)); const dip = Math.min(natural(-170, 20), natural(20, 260)); expect(t - dip).toBeGreaterThan(32); expect(t - dip).toBeLessThan(41);
    expect(natural(-10, 40)).toBeLessThan(Math.min(natural(-48, 40), natural(45, 10)) - 2);
  });
  it('alttaki taban daha alçakta; saray duvarı, silo ve kazı kenarı geçilmez', () => {
    for (let i = 1; i < TABAN.length; i++) expect(TABAN[i]).toBeLessThan(TABAN[i - 1] - 0.5);
    const w = duvarlar[1], m: V2 = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]; expect(groundY(...m) - TABAN[3]).toBeCloseTo(SARAY.yuk, 1); expect(r(...m)).toBe(false);
    expect(r(SILO.x, SILO.z)).toBe(false); expect(r(ALAN.x1 - 1.5, -4)).toBe(true); expect(RAMPALAR).toHaveLength(4); expect(r(...KAPI)).toBe(true);
  });
  it('kazı yukarıdan aşağı; dönem sırası en altta en eski', () => {
    expect(canDig(0, [])).toBe(true); expect(canDig(1, [])).toBe(false); expect(canDig(3, [0, 2])).toBe(false); expect(canDig(3, [0, 1, 2])).toBe(true);
    expect(orderOk({ 0: 'edc', 1: 'gtc', 2: 'otc2', 3: 'otc1' })).toBe(true); expect(orderOk({ 0: 'otc1', 1: 'gtc', 2: 'otc2', 3: 'edc' })).toBe(false); expect(PERIODS).toHaveLength(CUTS.length);
  });
  it('duraklar ve buluntular kaynaklı', () => { for (const s of [...SPOTS, ...CUTS]) expect(s.source.url).toMatch(/^https:\/\//); });
});
