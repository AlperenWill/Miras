import { describe, expect, it } from 'vitest';
import { ORGULER, SPOTS, START, donukBas, kat, katGuncelle, nearestOrgu, orguTamam, slide, type V2 } from '../src/app/games/cizre/site';
import { TEZGAH } from '../src/app/games/cizre/yapi';
import { PLAYABLES } from '../src/data/playables';

/** Oyunun kendi kurallarıyla gezinir: konum ve mezar odasında olup olmadığı birlikte taşınır */
function gez() {
  kat.alt = false; const q: [number, number, boolean][] = [[START.at[0] + 0.05, START.at[1] + 0.05, false]], s = new Set<string>(), A = 0.2;
  while (q.length) { const [x, z, a] = q.pop()!, k = `${Math.round(x / A)},${Math.round(z / A)},${a}`; if (s.has(k)) continue; s.add(k);
    for (const [u, v] of [[A, 0], [-A, 0], [0, A], [0, -A]] as V2[]) { kat.alt = a; const [nx, nz] = slide([x, z], u, v); if (nx === x && nz === z) continue; katGuncelle(nx, nz); q.push([nx, nz, kat.alt]); } }
  kat.alt = false; return (p: V2, r = 0.45) => [...s].some((k) => { const [a, b] = k.split(','); return Math.hypot(+a * A - p[0], +b * A - p[1]) < r; });
}
describe('Cizre Kırmızı Medrese — Tuğla Tuğla', () => {
  it('bütün duraklara ve örgü tezgâhlarına sokaktan yürünür', () => {
    const v = gez(); for (const s of SPOTS) expect(v(s.at), s.id).toBe(true); for (const o of ORGULER) { expect(v(o.at), o.id).toBe(true); expect(nearestOrgu(...o.at)?.id).toBe(o.id); }
    ORGULER.forEach((o, i) => expect(Math.hypot(TEZGAH[i][0] - o.at[0], TEZGAH[i][1] - o.at[1])).toBeLessThan(2));
  });
  it('her örgü yalnız bütün tuğlalar yerindeyken tamamlanır ve 45° adımla çözülür', () => {
    for (const o of ORGULER) {
      const dogru = o.eksik.map((i) => o.parca[i].a), bas = donukBas(o); expect(orguTamam(o, dogru), o.id).toBe(true); expect(orguTamam(o, bas)).toBe(false);
      dogru.forEach((_, k) => { const y = [...dogru]; y[k] = (y[k] + 45) % 180; expect(orguTamam(o, y)).toBe(false); let a = bas[k], n = 0; while (a !== dogru[k] && n < 4) { a = (a + 45) % 180; n++; } expect(a).toBe(dogru[k]); });
      expect(new Set(o.parca.map((t) => t.a)).size).toBeGreaterThanOrEqual(1);
    }
  });
  it('harita noktası gerçek yerinde; duraklar kaynaklı', () => {
    const p = PLAYABLES.find((q) => q.id === 'cizre-kirmizi')!; expect(p.coord[0]).toBeCloseTo(42.1881, 3); expect(p.coord[1]).toBeCloseTo(37.3252, 3);
    for (const s of SPOTS) expect(s.source.url).toMatch(/^https:\/\//);
  });
});
