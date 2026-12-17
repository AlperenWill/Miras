import { describe, expect, it } from 'vitest';
import { lionMane, lionStone, sculptLion } from './lionSculpt';

describe('Aslanlı Yol aslanı (SDF heykel)', () => {
  it('iç ve dış noktalar doğru: gövde içi negatif, ağız ve göz oyuğu boş', () => {
    expect(lionStone(-0.5, 0.5, 0)).toBeLessThan(0);
    expect(lionStone(1.9, 1.1, 0)).toBeGreaterThan(0);   // açık ağız
    expect(lionStone(1.5, 1.6, 0)).toBeLessThan(0);   // baş yüksekte
    expect(lionStone(0, 2, 0)).toBeGreaterThan(0);
    expect(lionMane(0.6, 1.0, 0)).toBeLessThan(0);
  });
  it('kapalı ve makul boyutta ağlar üretir', () => {
    for (const hi of [true, false]) {
      const t = performance.now(), { stone, mane } = sculptLion(hi), ms = performance.now() - t;
      const sv = stone.getAttribute('position').count, mv = mane.getAttribute('position').count;
      console.log(`aslan hi=${hi}: taş ${sv} köşe / ${stone.index!.count / 3} üçgen, yele ${mv} köşe, ${ms.toFixed(0)} ms`);
      expect(sv).toBeGreaterThan(hi ? 4000 : 400);
      expect(sv).toBeLessThan(hi ? 60000 : 8000);
      expect(mv).toBeGreaterThan(100);
    }
  });
});
