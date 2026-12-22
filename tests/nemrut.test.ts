import { describe, expect, it } from 'vitest';
import { BEST_HOUR, DRAG_HZ, GOLDEN, SUNRISE, SUNSET, approach, atmosphere, inGolden, phaseOf, restoreTarget, shouldUpdate, sunPosition, sunVector } from '../src/app/games/nemrut/DynamicLightingSystem';
import { BATI, COURT, DOGU, FIGURES, FRAME, ORTA, PATCH, TUMULUS, at, headSpot, heightAt, local, statueSpots } from '../src/app/games/nemrut/terrain';
import { walkable } from '../src/app/games/nemrut/site';
import { sample } from '../src/app/games/shared/grid';
import { wrapHour, clock } from '../src/app/games/nemrut/time';

describe('Nemrut: güneş ve atmosfer', () => {
  it('öğlen güneyde ve en yüksekte; gün doğumu doğuda, batımı batıda; gündüz ~13 saat', () => {
    const n = sunPosition(12); expect(n.elevation).toBeCloseTo(90 - 38 + 10, 0); expect(Math.abs(n.bearing - 180)).toBeLessThan(1);
    expect(sunPosition(SUNRISE).elevation).toBeCloseTo(0, 1); expect(sunPosition(SUNRISE).bearing).toBeLessThan(90); expect(sunPosition(SUNSET).bearing).toBeGreaterThan(270);
    expect(SUNSET - SUNRISE).toBeGreaterThan(12.5); expect(SUNSET - SUNRISE).toBeLessThan(13.5);
    expect(Math.hypot(...sunVector(9))).toBeCloseTo(1); expect(sunVector(SUNRISE + 1)[0]).toBeGreaterThan(0.8); expect(sunVector(SUNSET - 1)[0]).toBeLessThan(-0.8);
  });
  it('evreler: gece → şafak → sisli sabah → öğle → altın saat → alacakaranlık → gece', () => {
    expect([2, SUNRISE - 0.2, SUNRISE + 0.6, 12, SUNSET - 0.6, SUNSET + 0.2, 23].map(phaseOf)).toEqual(['gece', 'safak', 'sabah', 'ogle', 'altin', 'alacakaranlik', 'gece']);
  });
  it('sis sabah en yoğun, öğle en seyrek; yıldızlar yalnızca gece; tanrı ışınları güneş alçakken', () => {
    const dawn = atmosphere(SUNRISE + 0.5), noon = atmosphere(12), dusk = atmosphere(SUNSET - 0.5), night = atmosphere(1);
    expect(dawn.fogDensity).toBeGreaterThan(dusk.fogDensity); expect(dusk.fogDensity).toBeGreaterThan(noon.fogDensity);
    expect(night.stars).toBe(1); expect(noon.stars).toBe(0); expect(night.sunIntensity).toBe(0);
    expect(dawn.godRays).toBeGreaterThan(0.3); expect(noon.godRays).toBe(0); expect(night.godRays).toBe(0);
    expect(dusk.sunColor[2]).toBeLessThan(noon.sunColor[2]);                      // akşam ışığı daha sıcak
    expect(dawn.fogColor[0] - dawn.fogColor[2]).toBeLessThan(dusk.fogColor[0] - dusk.fogColor[2]);   // sabah gri, akşam pembe/altın
    expect(night.wind).toBeLessThan(noon.wind); expect(noon.wind).toBeLessThan(dusk.wind);
    for (let h = 0; h < 24; h += 0.25) { const a = atmosphere(h); expect(a.fogDensity).toBeGreaterThan(0); expect(a.godRays).toBeGreaterThanOrEqual(0); expect(a.godRays).toBeLessThanOrEqual(1); expect(a.ambient).toBeGreaterThan(0); }
  });
  it('pil: sürgü hareket ederken güncelleme 30 Hz, dururken her kare', () => {
    expect(DRAG_HZ).toBe(30); expect(shouldUpdate(1.0, 0.99, false)).toBe(true); expect(shouldUpdate(1.0, 0.99, true)).toBe(false); expect(shouldUpdate(1.0, 1 - 1 / 30, true)).toBe(true);
    let n = 0, last = -1; for (let f = 0; f < 60; f++) { const t = f / 60; if (shouldUpdate(t, last, true)) { n++; last = t; } } expect(n).toBe(30);
  });
});

describe('Nemrut: restore', () => {
  it('doğu terası gün doğumunda, batı terası gün batımında canlanır; yaklaşınca her saatte', () => {
    expect(inGolden('dogu', SUNRISE + 0.7)).toBe(true); expect(inGolden('bati', SUNRISE + 0.7)).toBe(false); expect(inGolden('bati', SUNSET - 0.7)).toBe(true);
    expect(restoreTarget('dogu', 12, false)).toBe(0); expect(restoreTarget('dogu', 12, true)).toBe(1); expect(restoreTarget('dogu', BEST_HOUR.dogu, false)).toBe(1);
    expect(BEST_HOUR.bati).toBeGreaterThan(GOLDEN.bati[0]); expect(BEST_HOUR.bati).toBeLessThan(GOLDEN.bati[1]);
  });
  it('geçiş yumuşak ve hedefi aşmaz', () => {
    let a = 0; const v: number[] = []; for (let i = 0; i < 240; i++) { a = approach(a, 1, 1 / 60); v.push(a); }
    expect(v[5]).toBeLessThan(0.15); expect(a).toBeGreaterThan(0.98); expect(Math.max(...v)).toBeLessThanOrEqual(1);
  });
});

describe('Nemrut: arazi ve heykeller', () => {
  it('tümülüs ~50 m, 145 m çap; teraslar düz ve gerçek kot farkında; dışarıda yamaç dik iner', () => {
    expect(TUMULUS.r * 2).toBe(145); expect(heightAt(0, 0) - heightAt(0, -80)).toBeGreaterThan(44); expect(heightAt(0, 0)).toBeLessThan(TUMULUS.h + 1);
    for (const s of [-10, 0, 10]) { for (const d of [14, 20, 28]) expect(Math.abs(heightAt(...at(DOGU, s, d)) - COURT.dogu)).toBeLessThan(0.1); for (const d of [5, 12, 19]) expect(Math.abs(heightAt(...at(BATI, s, d)) - COURT.bati)).toBeLessThan(0.1); }
    expect(heightAt(-240, 0)).toBeLessThan(-40); expect(heightAt(0, 240)).toBeLessThan(-40);
  });
  it('ayrıntılı zemin kenarda gerçek yükseklik verisiyle birleşir', () => {
    for (let t = -PATCH; t <= PATCH; t += 25) for (const [x, z] of [[t, -PATCH], [t, PATCH], [-PATCH, t], [PATCH, t]]) expect(heightAt(x, z)).toBeCloseTo(sample(ORTA, x, z), 4);
  });
  it('yürünen her yerde zemin basamaksız: yarım metrede en çok 0,6 m', () => {
    for (let x = -110; x < 115; x += 1) for (let z = -100; z < 115; z += 1) if (walkable(x, z)) for (const [dx, dz] of [[0.5, 0], [0, 0.5]]) if (walkable(x + dx, z + dz)) expect(Math.abs(heightAt(x + dx, z + dz) - heightAt(x, z)), `${x},${z}`).toBeLessThan(0.6);
  });
  it('beş dev heykel, yüzleri tümülüsten dışarı; başlar önlerinde yerde', () => {
    expect(FIGURES.map((f) => f.id)).toEqual(['antiochos', 'kommagene', 'zeus', 'apollon', 'herakles']);
    for (const side of ['dogu', 'bati'] as const) { const sp = statueSpots(side), f = FRAME[side]; expect(sp).toHaveLength(5);
      sp.forEach((s, i) => { const h = headSpot(side, i); expect(local(f, h.x, h.z)[1]).toBeGreaterThan(local(f, s.x, s.z)[1] + 7); expect(Math.hypot(h.x, h.z)).toBeGreaterThan(Math.hypot(s.x, s.z)); }); }
  });
  it('saat 0–24 arasında sarar ve biçimlenir', () => {
    expect(wrapHour(25)).toBe(1); expect(wrapHour(-1)).toBe(23); expect(clock(18.5)).toBe('18:30');
  });
});
