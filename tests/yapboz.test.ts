import { describe, expect, it } from 'vitest';
import { degistir, karistir } from '../src/app/games/shared/yer/yapboz';

describe('yapboz', () => {
  it('karışıkta hiçbir parça yerinde kalmaz ve parça kaybolmaz', () => {
    for (let k = 0; k < 50; k++) { const D = karistir(12); expect([...D].sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i)); expect(D.some((v, i) => v === i)).toBe(false); }
  });
  it('iki parça yer değiştirir', () => { expect(degistir([2, 0, 1], 0, 2)).toEqual([1, 0, 2]); });
});
