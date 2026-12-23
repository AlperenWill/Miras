import { describe, expect, it } from 'vitest';
import { AYAR, AYNA, DOGRU, DUVAR, ESKI, HEDEF, OKT, SPOTS, START, TEPE_BAS, TURBE_BAS, YENI, dateLabel, dayOf, duvardanGecer, isikZ, natural, sonuc, sunriseAzimuth, walkable, type V2 } from '../src/app/games/tillo/site';

describe('Tillo: ışık yolu', () => {
  it('güneş ekinokslarda tam doğudan, yazın kuzeyden doğar', () => {
    expect(Math.abs(sunriseAzimuth(dayOf(3, 21)) - 90)).toBeLessThan(1); expect(Math.abs(sunriseAzimuth(dayOf(9, 23)) - 90)).toBeLessThan(1);
    expect(sunriseAzimuth(dayOf(6, 21))).toBeLessThan(65); expect(sunriseAzimuth(dayOf(12, 21))).toBeGreaterThan(115);
  });
  it('duvarın penceresinden yalnız 21 Mart ve 23 Eylül çevresinde geçer', () => {
    const g = Array.from({ length: 365 }, (_, i) => i + 1).filter(duvardanGecer).map(dateLabel);
    expect(g).toContain('21 Mart'); expect(g).toContain('23 Eylül'); expect(g.length).toBeLessThan(9); expect(g.every((d) => /Mart|Eylül/.test(d))).toBe(true);
  });
  it('zincir ilk kopan halkayı söyler; yalnız 2011 penceresi ve doğru ayna sandukaya ulaşır', () => {
    const d = dayOf(3, 21), a = Math.round(DOGRU); expect(sonuc(dayOf(6, 1), a, YENI)).toBe('gun'); expect(sonuc(d, AYAR.bas, YENI)).toBe('ayna'); expect(sonuc(d, a, ESKI)).toBe('pencere'); expect(sonuc(d, a, YENI)).toBe('tamam');
    for (let c = AYAR.min; c <= AYAR.max; c++) expect(sonuc(d, c, ESKI)).not.toBe('tamam');
    // ışık düz bir çizgide pencereden geçip baş ucuna iner
    const y = OKT.x + OKT.a, t = (AYNA[0] - y) / (AYNA[0] - HEDEF[0]); expect(Math.abs(isikZ(DOGRU) - (AYNA[2] + (HEDEF[2] - AYNA[2]) * t))).toBeLessThan(0.01);
  });
  it('kuleden tepedeki duvar arazinin üstünden görünür', () => {
    const w = natural(DUVAR.x, DUVAR.z) + 2; for (let t = 0.01; t < 0.99; t += 0.002) expect(AYNA[1] + (w - AYNA[1]) * t).toBeGreaterThan(natural(AYNA[0] + (DUVAR.x - AYNA[0]) * t, AYNA[2] + (DUVAR.z - AYNA[2]) * t));
  });
  it('bütün duraklara başlangıçtan ya da tepeden yürünür', () => {
    const gez = (p: V2[]) => { const q = [...p], s = new Set<string>(); while (q.length) { const [x, z] = q.pop()!, k = `${Math.round(x * 4)},${Math.round(z * 4)}`; if (s.has(k)) continue; s.add(k); for (const [a, b] of [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) if (walkable(x + a, z + b)) q.push([x + a, z + b]); } return s; };
    const s = gez([START.at, TEPE_BAS.at]); for (const p of [...SPOTS.map((q) => q.at), TURBE_BAS.at]) expect(s.has(`${Math.round(p[0] * 4)},${Math.round(p[1] * 4)}`)).toBe(true);
  });
});
