/** Hasankeyf: yürüyüş, taşıma yolu, göl kotu ve duraklar */
import { describe, expect, it } from 'vitest';
import { AYAKLAR, CARD_BARAJ, CARD_TASIMA, DRIVE_AT, LAKE_Y, MAX_SPEED, MEYDAN, MINARE, PAD, RIVER, ROADS, ROAD_LEN, SPOTS, START, TOMB0, kayaUst, nehir, nearestSpot, onRoad, safeSpeed, slide, terrainY, walkable } from '../src/app/games/hasankeyf/site';

describe('Hasankeyf', () => {
  it('başlangıç, duraklar ve taşıma noktası yürünebilir; ırmak ve türbe değil', () => {
    expect(walkable(...START.at)).toBe(true); expect(walkable(...DRIVE_AT)).toBe(true);
    for (const s of SPOTS) expect(walkable(...s.at, RIVER.y, s.id === 'park' ? PAD : TOMB0), s.id).toBe(true);
    expect(walkable(95, -85)).toBe(false); expect(walkable(...TOMB0)).toBe(false); expect(walkable(...MINARE)).toBe(false);
  });
  it('başlangıçtan kıyıdaki bütün duraklara yürünür', () => {
    const G = 4, key = (x: number, z: number) => `${Math.round(x / G)},${Math.round(z / G)}`, seen = new Set([key(...START.at)]), q = [START.at];
    while (q.length) { const [x, z] = q.pop()!; for (const [a, b] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const n: [number, number] = [x + a, z + b]; if (!seen.has(key(...n)) && walkable(...n)) { seen.add(key(...n)); q.push(n); } } }
    for (const s of SPOTS.filter((v) => v.id !== 'park')) expect([...seen].some((k) => { const [a, b] = k.split(',').map((v) => +v * G); return Math.hypot(a - s.at[0], b - s.at[1]) < s.reach - 2; }), s.id).toBe(true);
  });
  it('yol türbeden başlar, yeni yerde biter ve yolda kalınır', () => {
    expect(ROADS[0][0]).toEqual(TOMB0); expect(ROADS[1].at(-1)).toEqual(PAD);
    ROADS.forEach((L, k) => { expect(ROAD_LEN[k]).toBeGreaterThan(180); for (const p of L) expect(onRoad(k, ...p)).toBe(true); expect(onRoad(k, L[0][0] + 60, L[0][1] + 60)).toBe(false); });
  });
  it('ikinci bölüm yokuştur ve güvenli hızı düşürür', () => {
    const [a] = ROADS[1], rise = MEYDAN.y - terrainY(...a), slope = rise / ROAD_LEN[1]; expect(rise).toBeGreaterThan(8); expect(slope).toBeGreaterThan(0.03); expect(slope).toBeLessThan(0.15);
    expect(safeSpeed(0)).toBeGreaterThan(MAX_SPEED); expect(safeSpeed(slope)).toBeLessThan(MAX_SPEED - 1);
  });
  it('göl kotunda eski yer su altında, yeni yer ve kale üstte', () => {
    for (const p of [TOMB0, MINARE, ...AYAKLAR]) expect(terrainY(...p)).toBeLessThan(LAKE_Y - 25);
    expect(terrainY(...PAD)).toBeGreaterThan(LAKE_Y + 10); expect(kayaUst(-90, 202)).toBeGreaterThan(LAKE_Y + 10); expect(walkable(...SPOTS[4].at, LAKE_Y, PAD)).toBe(true);
  });
  it('ilk iki köprü ayağı suda, üçüncüsü kıyıda', () => { expect(nehir(...AYAKLAR[0]).d).toBeLessThan(RIVER.half); expect(nehir(...AYAKLAR[1]).d).toBeLessThan(RIVER.half); expect(nehir(...AYAKLAR[2]).d).toBeGreaterThan(RIVER.half); });
  it('kayma türbenin içine sokmaz', () => { let p = START.at; for (let i = 0; i < 400; i++) p = slide(p, -0.1, -0.1); expect(Math.hypot(p[0] - TOMB0[0], p[1] - TOMB0[1])).toBeGreaterThan(5.9); });
  it('durakların kaynağı var ve birbirine karışmaz', () => {
    for (const s of [...SPOTS, CARD_TASIMA, CARD_BARAJ]) { expect(s.source.url).toMatch(/^https:/); expect(s.text.length).toBeGreaterThan(80); }
    for (const s of SPOTS) expect(nearestSpot(...s.at)?.id).toBe(s.id);
  });
});
