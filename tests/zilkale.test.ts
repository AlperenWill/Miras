/** Zil Kale (kısa): arazi, köprü, patika, kale, izler, sis; ortak tarih katmanı geçişi. */
import { describe, expect, it } from 'vitest';
import { BRIDGE, CASTLE, PATH, RIVER_HALF, SPOTS, START, WATER_Y, bridgeDeck, bridgeX, fogFar, groundY, nearestSpot, riverX, slide, terrain, walkable, type V2 } from '../src/app/games/zilkale/site';
import { activated, morphTarget, stepMorph } from '../src/app/games/shared/historyMorph';

/** Hedefe doğru adım adım yürür (oyundaki slide ile); takılırsa false */
function walkTo(p: V2, to: V2, step = 0.05): V2 | null {
  for (let i = 0; i < 6000; i++) {
    const dx = to[0] - p[0], dz = to[1] - p[1], d = Math.hypot(dx, dz); if (d < 0.3) return p;
    const n = slide(p, (dx / d) * step, (dz / d) * step); if (n[0] === p[0] && n[1] === p[1]) return null; p = n;
  }
  return null;
}

describe('Zil Kale arazisi', () => {
  it('dereye girilmez; köprü dereyi geçer, kamburdur ve suyun üstündedir', () => {
    for (let z = -80; z <= 70; z += 5) if (Math.abs(z - BRIDGE.z) > 2) expect(walkable(riverX(z), z), `${z}`).toBe(false);
    expect(walkable(bridgeX(), BRIDGE.z)).toBe(true);
    expect(bridgeDeck(bridgeX())).toBeGreaterThan(bridgeDeck(bridgeX() + BRIDGE.half) + 2);
    expect(bridgeDeck(bridgeX() + RIVER_HALF)).toBeGreaterThan(WATER_Y + 1.5);
    expect(terrain(riverX(0), 0)).toBeLessThan(WATER_Y);
  });
  it('kale burnu dereden yüksekte; başlangıç yürünebilir', () => {
    expect(terrain(CASTLE.x, CASTLE.z)).toBeGreaterThan(15);
    expect(walkable(START.at[0], START.at[1])).toBe(true);
  });
  it('patika baştan sona yürünür: serenderden köprüye, köprüden kale kapısına ve içeri', () => {
    let p: V2 | null = [...START.at];
    for (const q of PATH) { p = walkTo(p!, q); expect(p, `${q}`).not.toBeNull(); }
    p = walkTo(p!, [CASTLE.x + 2, CASTLE.z + 4]); expect(p).not.toBeNull();
    expect(groundY(p![0], p![1])).toBeGreaterThan(15);
  });
  it('kısa: patika ~150 m altında', () => {
    let len = Math.hypot(PATH[0][0] - START.at[0], PATH[0][1] - START.at[1]); for (let i = 1; i < PATH.length; i++) len += Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]);
    expect(len).toBeLessThan(150);
  });
});
describe('İzler ve sis', () => {
  it('her ize yürüyerek varılır ve iz yanında bulunur; kaynaklar https', () => {
    for (const s of SPOTS) {
      expect(walkable(s.at[0], s.at[1]), s.id).toBe(true);
      expect(nearestSpot(s.at[0], s.at[1])?.id).toBe(s.id);
      expect(s.source.url).toMatch(/^https:\/\//);
      expect(s.mark[1]).toBeGreaterThan(groundY(s.at[0], s.at[1]));
    }
  });
  it('sis her izle açılır; hepsi bulununca vadi açılır', () => {
    for (let k = 1; k <= SPOTS.length; k++) expect(fogFar(k)).toBeGreaterThan(fogFar(k - 1));
    expect(fogFar(0)).toBeLessThan(50); expect(fogFar(SPOTS.length)).toBeGreaterThan(500);
  });
});
describe('Tarih katmanı geçişi (ortak, Efes kullanır)', () => {
  it('yakında hedef 1, uzakta 0; 0,5 eşiği bir kez tetiklenir', () => {
    const l = { s: 10, reach: 5 }; expect(morphTarget(10, l)).toBe(1); expect(morphTarget(20, l)).toBe(0);
    let m = 0, fired = 0; for (let i = 0; i < 90; i++) { const n = stepMorph(m, 1, 1 / 60); if (activated(m, n)) fired++; m = n; } expect(m).toBeGreaterThan(0.9); expect(fired).toBe(1);
  });
});
