import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { ALT, MARS_PLAT, MERDIVEN, PANO, PUZZLE_START, RESTORE, SPOTS, START, UST, ZEMIN, kat, movesLeft, nearestSpot, rotateTile, slide, solved, walkable, yer } from '../src/app/games/zeugma/site';
import { PHOTOS } from '../src/app/games/zeugma/photos';

/** Başlangıçtan yürünerek varılan bütün yerler: 0,25 m ızgara, kat ayrımıyla */
const ulasilan = (() => {
  const q = 0.25, seen = new Map<string, number>(), key = (i: number, j: number, y: number) => `${i},${j},${kat(y)}${Math.round(y)}`, st: [number, number, number][] = [[Math.round(START.at[0] / q), Math.round(START.at[1] / q), START.y]]; seen.set(key(...st[0]), START.y);
  while (st.length) { const [i, j, y] = st.pop()!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + a) * q, z = (j + b) * q; if (!walkable(x, z, y)) continue; const h = yer(x, z, y)!, k = key(i + a, j + b, h); if (seen.has(k)) continue; seen.set(k, h); st.push([i + a, j + b, h]); } }
  return [...seen.entries()].map(([k, y]) => { const [i, j] = k.split(','); return [+i * q, y, +j * q] as const; });
})();
const varir = (x: number, z: number, y: number, r: number) => ulasilan.some((p) => Math.abs(p[1] - y) < 0.5 && Math.hypot(p[0] - x, p[2] - z) < r);

describe('Zeugma Mozaik Müzesi', () => {
  it('bütün duraklar ve onarım masası avludan yürünerek ulaşılır', () => {
    for (const s of SPOTS) expect(varir(s.at[0], s.at[1], s.y, 0.6), s.id).toBe(true);
    expect(varir(RESTORE.c[0], RESTORE.c[1], 0, 1)).toBe(true);
  });
  it('üç kat da gezilir, bina dışına ve boşluğa çıkılmaz', () => {
    expect(new Set(ulasilan.map((p) => kat(p[1]))).size).toBe(3);
    for (const [x, , z] of ulasilan) { expect(x).toBeGreaterThan(-50); expect(x).toBeLessThan(58); expect(z).toBeGreaterThan(-16.6); expect(z).toBeLessThan(43); }
    expect(walkable(5, -8, UST)).toBe(false); expect(walkable(-12, 10, 0)).toBe(false); expect(walkable(MARS_PLAT.x0 + 2, 6.5, 0)).toBe(true);
  });
  it('mozaiklere basılmaz, duvarın içinden geçilmez', () => {
    for (const m of ZEMIN) expect(ulasilan.some((p) => Math.abs(p[1] - m.y) < 0.25 && Math.abs(p[0] - m.x) < m.w / 2 && Math.abs(p[2] - m.z) < m.d / 2), m.r).toBe(false);
    const [x, y, z] = slide([55, UST, -10], 0, -20); expect(z).toBeGreaterThan(-14.5); expect(Math.abs(x - 55)).toBeLessThan(0.01); expect(y).toBe(UST);
  });
  it('merdivenler katları kesintisiz bağlar', () => {
    expect(MERDIVEN[0].a).toBe(ALT); expect(MERDIVEN[1].b).toBe(UST);
    expect(slide([15.5, 0, 5.9], 15, 0)[1]).toBe(UST); expect(slide([30, 0, 5.9], -15, 0)[1]).toBe(ALT);
  });
  it('durakların kaynağı var ve katlar karışmaz', () => {
    for (const s of SPOTS) { expect(s.source.url).toMatch(/^https:\/\//); expect(s.text.length).toBeGreaterThan(80); expect(nearestSpot(s.at[0], s.at[1], s.y)?.id).toBe(s.id); expect(nearestSpot(s.at[0], s.at[1], s.y + 5)?.id).not.toBe(s.id); }
  });
  it('mozaik görselleri ve kart fotoğrafları yerinde', () => {
    for (const r of [...ZEMIN, ...PANO].map((m) => m.r)) if (r !== 'oval') expect(existsSync(`public/zeugma/${r}.webp`), r).toBe(true);
    for (const p of Object.values(PHOTOS)) { expect(existsSync(`public/foto/${p!.file}`), p!.file).toBe(true); expect(p!.license).toMatch(/^CC BY/); }
  });
  it('pano çözülebilir ve başta hiçbir parça doğru değil', () => {
    expect(PUZZLE_START.every((r) => r !== 0)).toBe(true); let r = PUZZLE_START.slice(); const n = movesLeft(r);
    for (let k = 0; k < n; k++) r = rotateTile(r, r.findIndex((v) => v !== 0)); expect(solved(r)).toBe(true);
  });
});
