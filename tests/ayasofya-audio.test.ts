import { describe, expect, it } from 'vitest';
import { REVERB_SECONDS, RUN_FROM, ambience, stepRate, surfaceAt } from '../src/app/games/ayasofya/AudioManager';
import { EXTRAS, walkable } from '../src/app/games/ayasofya/walk';
import { RUN_SPEED, WALK_SPEED } from '../src/app/games/shared/speed';

describe('Ayasofya sesi', () => {
  it('zemin: içeride halı, narteks/galeri mermer, avlu yolu taş, yan tarhlar çim', () => {
    expect(surfaceAt('nef', 0, 0)).toBe('hali');
    expect(surfaceAt('apsis', 25, 0)).toBe('hali');
    expect(surfaceAt('narteks', -38, 0)).toBe('mermer');
    expect(surfaceAt('galeri', 0, 22)).toBe('mermer');
    expect(surfaceAt('avlu', -95, 0)).toBe('tas');
    expect(surfaceAt('avlu', -95, 25)).toBe('cim');
  });
  it('adım ritmi: durunca yok, yürürken ~2/sn, koşarken daha sık ve koşu sayılır', () => {
    expect(stepRate(0)).toBe(0);
    const w = stepRate(WALK_SPEED), r = stepRate(RUN_SPEED);
    expect(w).toBeGreaterThan(1.7); expect(w).toBeLessThan(2.4);
    expect(r).toBeGreaterThan(w); expect(r).toBeLessThan(3.2);
    expect(WALK_SPEED).toBeLessThan(RUN_FROM); expect(RUN_SPEED).toBeGreaterThan(RUN_FROM);
  });
  it('yankı süreleri ve ortam karışımı: nef en uzun; kuşlar yalnızca dışarıda/narteks, uğultu içeride yankılı', () => {
    expect(REVERB_SECONDS.nef).toBeGreaterThan(REVERB_SECONDS.apsis);
    expect(REVERB_SECONDS.galeri).toBeLessThan(REVERB_SECONDS.narteks);
    expect(ambience('nef').birds).toBe(0); expect(ambience('avlu').birds).toBe(1);
    expect(ambience('nef').crowdWet).toBeGreaterThan(ambience('avlu').crowdWet);
  });
});

describe('Ayasofya ziyaretçileri', () => {
  it('davranışlı figürlerin hedefi var; gruplar aynı/paralel yolda; yol verme payı (0,6 m) yol noktalarında da yürünebilir', () => {
    for (const e of EXTRAS) if (e.act) expect(e.target, e.id).toBeDefined();
    // aynı gruptakiler aynı ya da paralel yolda (aynı nokta sayısı ve uzunluk) → birlikte durup yürürler
    const len = (p: [number, number][]) => p.reduce((s, a, i) => s + Math.hypot(a[0] - p[(i + 1) % p.length][0], a[1] - p[(i + 1) % p.length][1]), 0);
    const groups = new Map<string, [number, number][]>();
    for (const e of EXTRAS) if (e.group && e.path) { const g = groups.get(e.group); if (g) { expect(e.path.length, e.id).toBe(g.length); expect(len(e.path), e.id).toBeCloseTo(len(g), 1); } else groups.set(e.group, e.path); }
    for (const e of EXTRAS) if (e.path) for (const p of e.path) expect(walkable(e.level, p[0], p[1]), e.id).toBe(true);
  });
  it('düşük kademede az figür kalır', () => {
    const low = EXTRAS.filter((e) => !e.minTier).length;
    expect(low).toBeLessThanOrEqual(15); expect(EXTRAS.length).toBeGreaterThan(30);
  });
});
