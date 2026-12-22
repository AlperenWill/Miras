import { describe, expect, it } from 'vitest';
import { BOXES, COURT, LAKE, SPOTS, START, TREES, ZELIHA, blocked, edgeDist, feedPoint, floorAt, inPoly, move, terrain, CORE, type V2 } from '../src/app/games/balikligol/site';

/** 0,5 m'lik ızgarada başlangıçtan yürüyerek ulaşılan yerler */
const reach = (() => { const K = 0.5, key = (x: number, z: number) => Math.round(x / K) + ',' + Math.round(z / K), seen = new Set<string>(), q: V2[] = [[Math.round(START.at[0] / K) * K, Math.round(START.at[1] / K) * K]]; seen.add(key(...q[0]));
  while (q.length) { const [x, z] = q.pop()!; for (const [a, b] of [[K, 0], [-K, 0], [0, K], [0, -K]]) { const n: V2 = [x + a, z + b], k = key(...n); if (seen.has(k) || blocked(...n)) continue; const m = move(x, z, a, b); if (Math.hypot(m[0] - n[0], m[1] - n[1]) > 0.05) continue; seen.add(k); q.push(n); } }
  return (x: number, z: number) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (seen.has(key(x + i * K, z + j * K))) return true; return false; }; })();

describe('Balıklıgöl', () => {
  it('ölçüler gerçek plana uyar: göl ~150 × 30 m, Aynzeliha ~45 × 28 m', () => {
    const span = (p: V2[], i: 0 | 1) => Math.max(...p.map((q) => q[i])) - Math.min(...p.map((q) => q[i])); expect(span(LAKE, 0)).toBeGreaterThan(140); expect(span(LAKE, 0)).toBeLessThan(155); expect(span(ZELIHA, 0)).toBeGreaterThan(38);
  });
  it('başlangıç ve duraklar boş yerde, hepsine yürünerek gidilir', () => { expect(blocked(...START.at)).toBe(false); for (const s of SPOTS) { expect(blocked(...s.at), s.id).toBe(false); expect(reach(...s.at), s.id).toBe(true); } });
  it('suya ve duvarların içine girilmez', () => { expect(floorAt(40, 14)).toBeNull(); expect(floorAt(50, 117)).toBeNull(); for (const b of BOXES) expect(blocked(b.x, b.z)).toBe(true); });
  it('kent, kale ve Mevlid-i Halil Camii gezilemez', () => { for (const [x, z] of [[0, 250], [200, 165], [20, -120], [300, 0], [-200, 0]] as V2[]) expect(floorAt(x, z)).toBeNull(); });
  it('avlu rıhtımdan yüksek; oyun alanı düz, tepe yükselir', () => { expect(floorAt(60, -14)).toBe(COURT); expect(floorAt(60, 30)).toBe(0); expect(terrain(CORE.x0 + 20, CORE.z0 + 20)).toBe(0); expect(terrain(0, 280)).toBeGreaterThan(25); });
  it('yem yalnız kıyıdan ve suya bakınca atılır', () => { const s = SPOTS[0]; const p = feedPoint(...s.at, 0)!; expect(p).not.toBeNull(); expect(inPoly(LAKE, ...p)).toBe(true); expect(feedPoint(...s.at, Math.PI)).toBeNull(); expect(feedPoint(110, 0, 0)).toBeNull(); });
  it('ağaçlar suyun ve yapıların dışında', () => { expect(TREES.length).toBeGreaterThan(60); for (const t of TREES) { expect(inPoly(LAKE, t.x, t.z) || inPoly(ZELIHA, t.x, t.z)).toBe(false); expect(edgeDist(LAKE, t.x, t.z)).toBeGreaterThan(1); } });
  it('her kart kısa, kaynaklı', () => { expect(new Set(SPOTS.map((s) => s.id)).size).toBe(SPOTS.length); for (const s of SPOTS) { expect(s.text.length).toBeLessThan(330); expect(s.source.url).toMatch(/^https:/); } });
});
