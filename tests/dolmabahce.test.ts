/** Dolmabahçe: rota, bölgeler, parıltı avı, nabız, avize kristal matematiği. */
import { describe, expect, it } from 'vitest';
import { LANDING, ROUTE_LEN, ROOMS, START, STAIR, UPPER, clampToRoom, closestS, routeAt, slideWalk, stairPoint, supportAt, zoneAt } from '../src/app/games/dolmabahce/palace';
import { SPARKLES, nearSparkle, nearSparkleAt, nextUnfound, pulse } from '../src/app/games/dolmabahce/SparkleHuntMechanic';

const inside = (p: [number, number, number]) => ROOMS.some((r) => p[0] >= r.x0 - 0.01 && p[0] <= r.x1 + 0.01 && p[2] >= r.z0 - 0.01 && p[2] <= r.z1 + 0.01 && p[1] >= r.y - 0.01 && p[1] <= r.y + r.h);
describe('Dolmabahçe rotası', () => {
  it('rota baştan sona odaların içinden geçer; bölgeler sırayla gelir; merdiven 6 m tırmanır', () => {
    const seen: string[] = [];
    for (let s = 0; s <= ROUTE_LEN; s += 0.2) { const r = routeAt(s); expect(inside(r.p), `${s} ${r.p}`).toBe(true); const z = zoneAt(r.p); if (seen[seen.length - 1] !== z) seen.push(z); }
    expect(seen).toEqual(['medhal', 'muayede', 'avize', 'muayede', 'koridor', 'merdiven', 'sufera', 'ataturk']);
    expect(routeAt(0).p[1]).toBe(0); expect(routeAt(ROUTE_LEN).p[1]).toBe(UPPER); expect(ROUTE_LEN).toBeGreaterThan(80);
  });
  it('merdiven kolları tabanda ayrık başlar, kavis çizip sahanlıkta buluşur (çift kollu at nalı)', () => {
    const a0 = stairPoint(-1, 0), b0 = stairPoint(1, 0), a1 = stairPoint(-1, 1), b1 = stairPoint(1, 1);
    expect(b0[0] - a0[0]).toBeGreaterThan(8); expect(a0[1]).toBe(0); expect(a1[0]).toBeCloseTo(b1[0]); expect(a1[2]).toBeCloseTo(b1[2]); expect(a1[1]).toBe(UPPER);
    expect(Math.hypot(stairPoint(-1, 0.5)[0] - STAIR.cx, stairPoint(-1, 0.5)[2] - STAIR.cz)).toBeCloseTo(STAIR.r);
  });
  it('kamera kısıtlaması odanın içinde tutar', () => { const c = clampToRoom('medhal', [-50, 99, 30]); expect(inside(c)).toBe(true); });
});
describe('Parıltı avı', () => {
  it('her nesneye rotadan ulaşılır (yakınında "İncele" çıkar); kaynaklar https', () => {
    for (const k of SPARKLES) { expect(nearSparkle(k.sAnchor)?.id, k.id).toBe(k.id); expect(k.source.url).toMatch(/^https:\/\//); expect(k.sAnchor).toBeGreaterThanOrEqual(0); }
    expect(new Set(SPARKLES.map((k) => k.id)).size).toBe(SPARKLES.length);
  });
  it('nabız: bulunmamış nesne bulunmuştan parlak tepe yapar; pil tasarrufunda sabit; değerler sınırlı', () => {
    const k = SPARKLES[0]; let max = 0, maxF = 0;
    for (let t = 0; t < 10; t += 0.01) { max = Math.max(max, pulse(t, k, false, false)); maxF = Math.max(maxF, pulse(t, k, true, false)); }
    expect(max).toBeGreaterThan(1.6); expect(maxF).toBeLessThan(0.55);
    expect(pulse(0, k, false, true)).toBeCloseTo(pulse(3.3, k, false, true));
    for (let t = 0; t < 5; t += 0.1) expect(pulse(t, k, false, false)).toBeGreaterThanOrEqual(0.35);
  });
  it('çift dokunuş en yakın bulunmamış nesneyi seçer', () => {
    const first = SPARKLES[0]; expect(nextUnfound(first.sAnchor, [])?.id).toBe(first.id);
    expect(nextUnfound(first.sAnchor, [first.id])?.id).not.toBe(first.id); expect(nextUnfound(0, SPARKLES.map((k) => k.id))).toBeNull();
    expect(closestS(routeAt(40).p)).toBeCloseTo(40, 0);
  });
});

import { GRAND, SALON, crystalLayout, orbitCamera } from '../src/app/games/dolmabahce/CrystalChandelier';
import { chandelierLod, reflectionPlan, reflectorRoom } from '../src/app/games/dolmabahce/ReflectionOptimizer';
describe('Kristal avize ve optimizasyon', () => {
  it('dev avizede binlerce damla; çelenkler parabol (uçlarda sığ, ortada derin); ölçek seyreltir', () => {
    const all = crystalLayout(GRAND, 1), low = crystalLayout(GRAND, 0.3);
    expect(all.length).toBeGreaterThan(2000); expect(low.length).toBeLessThan(all.length * 0.45); expect(crystalLayout(SALON).length).toBeGreaterThan(300);
    for (const d of all) { const r = Math.hypot(d.p[0], d.p[2]); expect(r).toBeLessThan(4.2); expect(d.s).toBeGreaterThan(0); }
  });
  it('yörünge kamerası avizenin altında, sabit yarıçapta döner', () => {
    for (const t of [0, 5, 13]) { const c = orbitCamera([0, 17, -20], t); expect(Math.hypot(c[0], c[2] + 20)).toBeCloseTo(8.5); expect(c[1]).toBeLessThan(17); }
  });
  it('yansıma planı: düşükte küp, yüksekte düzlemsel + transmission; pil tasarrufu düşüğe iner; tek yansıtıcı oda', () => {
    expect(reflectionPlan('low', false).reflect).toBe('cube'); expect(reflectionPlan('high', false).reflect).toBe('planar'); expect(reflectionPlan('high', false).transmission).toBe(true);
    expect(reflectionPlan('high', true).reflect).toBe('cube'); expect(reflectionPlan('medium', false).transmission).toBe(false);
    expect(reflectorRoom('avize')).toBe('muayede'); expect(reflectorRoom('merdiven')).toBeNull();
  });
  it('avize LOD histerezisi sınırda titremez', () => {
    const p = reflectionPlan('medium', false); let l = chandelierLod(p.lodNear - 1, 'siluet', p); expect(l).toBe('detay');
    l = chandelierLod(p.lodNear + 1, l, p); expect(l).toBe('detay'); l = chandelierLod(p.lodNear * 1.2, l, p); expect(l).toBe('siluet');
  });
});

describe('Dolmabahçe serbest yürüyüş', () => {
  it('rota baştan sona yürünür: kapılardan geçilir, merdivenle 2. kata çıkılır, Süfera kapısından Atatürk odasına varılır', () => {
    const p = { x: START.x, y: START.y, z: START.z };
    for (let s = 0; s <= ROUTE_LEN; s += 0.1) {
      const t = routeAt(s).p, dx = t[0] - p.x, dz = t[2] - p.z;
      expect(slideWalk(p, dx, dz) || Math.hypot(dx, dz) < 1e-6, `s=${s.toFixed(1)} ${t}`).toBe(true);
      expect(Math.hypot(p.x - t[0], p.z - t[2]), `s=${s}`).toBeLessThan(0.05);
    }
    expect(p.y).toBe(UPPER); expect(zoneAt([p.x, p.y, p.z])).toBe('ataturk');
  });
  it('görünmez duvar yok: salonların köşelerine kadar yürünür; duvar, sütun ve düşme engeller', () => {
    expect(supportAt(-19.5, -39.5, 0)).toBe(0);   // Muayede köşesi
    expect(supportAt(8.6, 0.5, 0)).toBe(0);       // Medhal köşesi
    expect(supportAt(43.6, -49.6, UPPER)).toBe(UPPER);   // Süfera köşesi
    expect(supportAt(10, -0.02, 0)).toBeNull();   // Medhal–Muayede duvarı (kapı dışında)
    expect(supportAt(0, 14, 0)).toBeNull();       // kapalı giriş kapısı
    expect(supportAt(-17, -37, 0)).toBeNull();    // sütun
    expect(supportAt(35, (LANDING.z1 + 1.5), UPPER)).toBeNull();   // sahanlıktan merdiven boşluğuna düşme
    expect(supportAt(35, -32, UPPER)).toBe(UPPER);   // Süfera kapısı (2. kat)
    expect(supportAt(35, -32, 0)).toBeNull();        // alt katta aynı yer duvar
  });
  it('her parıltının önünde "İncele" çıkar', () => {
    for (const k of SPARKLES) expect(nearSparkleAt(k.anchor)?.id, k.id).toBe(k.id);
  });
});
