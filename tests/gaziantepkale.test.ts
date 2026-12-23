import { describe, expect, it } from 'vitest';
import { BULUNTULAR, KATMANLAR, SPOTS, START, groundY, kat, katGuncelle, nearestBuluntu, slide, yerlestir, type V2 } from '../src/app/games/gaziantepkale/site';
import { PLAYABLES } from '../src/data/playables';

/** Oyunun kendi kurallarıyla gezinir; bulunulan kat (açık hava, geçit, tünel) konumla birlikte taşınır */
function gez() {
  const A = 0.5, s = new Map<string, number>(), key = (x: number, z: number, k: number) => `${Math.round(x / A)},${Math.round(z / A)},${k}`; kat.k = 0;
  const q: [number, number, number][] = [[START.at[0] + 0.05, START.at[1] + 0.05, 0]]; let sicrama = 0;
  while (q.length) { const [x, z, a] = q.pop()!, k = key(x, z, a); if (s.has(k)) continue; kat.k = a; const y = groundY(x, z); s.set(k, y);
    for (const [u, v] of [[A, 0], [-A, 0], [0, A], [0, -A]] as V2[]) { kat.k = a; const [nx, nz] = slide([x, z], u, v); if (nx === x && nz === z) continue; katGuncelle(nx, nz); sicrama = Math.max(sicrama, Math.abs(groundY(nx, nz) - y)); q.push([nx, nz, kat.k]); } }
  kat.k = 0; const L = [...s.keys()].map((k) => k.split(',').map(Number)); return { sicrama, var: (p: V2, k: number, r = 0.6) => L.some(([a, b, c]) => c === k && Math.hypot(a * A - p[0], b * A - p[1]) < r) };
}
describe('Gaziantep Kalesi — Antep\'in Tepesi', () => {
  it('bütün duraklara ve buluntulara sokaktan yürünür; zeminde sıçrama yok', () => {
    const g = gez(); for (const s of [...SPOTS, ...BULUNTULAR]) expect(g.var(s.at, s.k), s.id).toBe(true);
    expect(g.sicrama).toBeLessThan(0.8); for (const b of BULUNTULAR) { kat.k = b.k; expect(nearestBuluntu(...b.at)?.id).toBe(b.id); } kat.k = 0;
  }, 40000);
  it('her katmana bir buluntu düşer; yalnız doğru katman kabul edilir', () => {
    expect(new Set(BULUNTULAR.map((b) => b.kat)).size).toBe(KATMANLAR.length);
    for (const b of BULUNTULAR) expect(KATMANLAR.filter((k) => yerlestir(b, k.id)).map((k) => k.id)).toEqual([b.kat]);
  });
  it('harita noktası gerçek yerinde; duraklar kaynaklı', () => {
    const p = PLAYABLES.find((q) => q.id === 'gaziantep-kale')!; expect(p.coord[0]).toBeCloseTo(37.3832, 3); expect(p.coord[1]).toBeCloseTo(37.0665, 3);
    for (const s of [...SPOTS, ...BULUNTULAR]) expect(s.source.url).toMatch(/^https:\/\//);
  });
});
