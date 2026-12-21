import { describe, expect, it } from 'vitest';
import { showcaseGeo } from '../src/app/monuments/anitkabir/vitrin';
import data from '../src/app/monuments/data/ankara-anitkabir.json';
import { COL_Z, CORR, INNER, LIBRARY, DOORS, EXHIBITS, EXIT_AT, FOKS, HALL, MUSE1, MUSE2, PANORAMAS, SARCOPHAGUS, SARC_BOTTOM_W, SARC_PLINTH, SARC_SIZE, portalXs, VAULTS, allColliders, arcOf, museumBlocked, nearestInteract, pierXs, FLAG_STAND, questInteract, torchPositions } from '../src/app/monuments/anitkabir/interior';
import { ENTRY, ENTRY_DROP, ENTRY_Z1, STATUES, STATUE_PED, FRONT_X, HOTSPOTS, LION_ROAD, MAUSOLEUM, PLAZA, PODIUM_H, POSES, KURSU, STAIR_X0, STAIRS, TERRACE_X, WALK, stepHalfW, stepX, groundHeight, lionPedestals, BRAZIER_WALL, LION_PAIR, PODIUM_H as PH, terrainHeight, isClear, lions, mausoleumColumns, stairSteps, towers } from '../src/app/monuments/anitkabir/layout';

describe('Anıtkabir yerleşimi (1:1 ölçek)', () => {
  it('bilinen ölçü ve sayılar', () => {
    expect([MAUSOLEUM.len, MAUSOLEUM.wid, MAUSOLEUM.h]).toEqual([57.35, 41.65, 17]);
    expect(MAUSOLEUM.podium.x1 - MAUSOLEUM.podium.x0).toBeCloseTo(72, 6);
    expect(MAUSOLEUM.podium.halfW * 2).toBe(52);
    expect(mausoleumColumns()).toHaveLength(44);
    expect(new Set(mausoleumColumns().map((c) => c.join())).size).toBe(44);
    expect(stairSteps()).toHaveLength(42);
    expect(lions()).toHaveLength(24);
    expect(towers()).toHaveLength(10);
    expect([PLAZA.w, PLAZA.d, LION_ROAD.length]).toEqual([129, 84.25, 262]);
  });
  it('Aslanlı Yol girişi: 26 basamak yola çıkar, heykel grupları kule önünde ve içinden geçilmez', () => {
    expect(ENTRY.steps).toBe(26);
    expect(terrainHeight(LION_ROAD.x, ENTRY.z0 + 1)).toBeCloseTo(0, 5);
    expect(terrainHeight(LION_ROAD.x, ENTRY_Z1)).toBeCloseTo(-ENTRY_DROP, 5);
    const side = (id: string) => Math.sign(STATUES.find((s) => s.id === id)!.pos[0] - LION_ROAD.x);
    expect(side('kadinlar')).toBe(-side('erkekler'));
    for (const s of STATUES) {
      expect(s.pos[1]).toBeGreaterThan(STATUE_PED.h);
      expect(allColliders().some(([x0, z0, x1, z1]) => s.pos[0] > x0 && s.pos[0] < x1 && s.pos[2] > z0 && s.pos[2] < z1), s.id).toBe(true);
    }
    // yolun ortası merdivenin altından aslanlara kadar açık
    for (let z = ENTRY_Z1 + 0.5; z < LION_ROAD.startZ; z += 1) expect(allColliders().some(([x0, z0, x1, z1]) => LION_ROAD.x > x0 - WALK.radius && LION_ROAD.x < x1 + WALK.radius && z > z0 && z < z1)).toBe(false);
  });
  it('merdiven meydandan mozole terasına ulaşır', () => {
    const s = stairSteps(), last = s[s.length - 1];
    expect(last.pos[1] + last.size[1] / 2).toBeCloseTo(PODIUM_H, 5);
  });
  it('aslanlar kendi kaidesinde, iki yanda altışar çift halinde (resmî site: 24 aslan, çiftler)', () => {
    const P = lionPedestals();
    expect(P).toHaveLength(24);
    lions().forEach((l, i) => { expect(l.pos[0]).toBe(P[i][0]); expect(l.pos[2]).toBe(P[i][2]); });
    for (const s of [-1, 1]) {
      const z = lions().filter((l) => Math.sign(l.pos[0] - LION_ROAD.x) === s).map((l) => l.pos[2]).sort((a, b) => a - b);
      expect(z).toHaveLength(12);
      for (let i = 0; i < 12; i += 2) expect(z[i + 1] - z[i]).toBeCloseTo(LION_PAIR, 5);
      for (let i = 2; i < 12; i += 2) expect(z[i] - z[i - 1]).toBeGreaterThan(LION_PAIR * 3);
    }
  });
  it('kuleler: Zafer ve Barış batı köşelerinde, İnkılap ve Cumhuriyet mozole tarafında', () => {
    const T = Object.fromEntries(towers().map((t) => [t.name, t.pos]));
    expect(T['Zafer'][0]).toBeLessThan(-PLAZA.w / 2); expect(T['Barış'][0]).toBe(T['Zafer'][0]);
    expect(T['Zafer'][2]).toBeLessThan(0); expect(T['Barış'][2]).toBeGreaterThan(0);
    expect(T['İnkılap'][0]).toBeGreaterThan(T['Misak-ı Millî'][0]); expect(T['İnkılap'][2]).toBe(T['Misak-ı Millî'][2]);
    expect(T['Cumhuriyet'][0]).toBeGreaterThan(T['Müdafaa-i Hukuk'][0]); expect(T['Cumhuriyet'][2]).toBe(T['Müdafaa-i Hukuk'][2]);
  });
  it('müzeden Müdafaa-i Hukuk Kulesi önüne çıkılır; Foks kitaplıkta durur', () => {
    const d = DOORS.find((x) => x.id === 'muze2-cik')!, mh = towers().find((t) => t.name === 'Müdafaa-i Hukuk')!;
    expect(d.to.x).toBe(mh.pos[0]); expect(d.to.z).toBeGreaterThan(EXIT_AT[1]); expect(EXIT_AT[0]).toBe(mh.pos[0]);
    expect(FOKS.at[0]).toBeGreaterThan(LIBRARY.x0); expect(FOKS.at[0]).toBeLessThan(LIBRARY.x1); expect(Math.abs(FOKS.at[1])).toBeLessThan(LIBRARY.z1);
  });
  it('mozole cephesi: köşeler dahil önde 10, yanda 14 paye; ortadaki aralık daha geniş', () => {
    const c = mausoleumColumns(), front = c.filter((p) => Math.abs(p[0] - FRONT_X - 1) < 0.01).map((p) => p[2]).sort((a, b) => a - b);
    expect(front).toHaveLength(10);
    expect(c.filter((p) => Math.abs(p[2] - (MAUSOLEUM.wid / 2 - 1)) < 0.01)).toHaveLength(14);
    expect(front[5] - front[4]).toBeGreaterThan(front[1] - front[0]);
  });
  it('merdiven: tek kol, duvarların önünde yana açılır; duvarlar arasında cephe genişliğinde', () => {
    expect(stepHalfW(0)).toBeGreaterThan(BRAZIER_WALL.z0 + 5);
    for (let k = 1; k < 42; k++) expect(stepHalfW(k)).toBeLessThanOrEqual(stepHalfW(k - 1));
    expect(stepHalfW(41)).toBe(BRAZIER_WALL.z0);
    expect(Math.abs(stepHalfW(41) * 2 - MAUSOLEUM.wid)).toBeLessThan(3);
    expect(BRAZIER_WALL.x0).toBeCloseTo(stepX(STAIRS.front), 6);
    expect(BRAZIER_WALL.h).toBeGreaterThan(PH - 1);
  });
  it('aslanlar ve yol ağaçsız alanda kalır', () => {
    for (const l of lions()) expect(isClear(l.pos[0], l.pos[2])).toBe(false);
  });
});

describe('yürüme modu', () => {
  const hit = (x: number, z: number) => allColliders().some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  it('zemin: meydan 0, merdiven rampa, teras ve hol kaide yüksekliğinde', () => {
    expect(groundHeight(0, 0)).toBe(0);
    expect(groundHeight(STAIR_X0 + 0.1, 0)).toBeGreaterThan(0);
    expect(groundHeight(stepX(21), 0)).toBeCloseTo(PODIUM_H / 2, 5);
    expect(groundHeight(BRAZIER_WALL.x0 - 0.1, stepHalfW(0) - 0.05)).toBeLessThan(0.1);   // yana açılan uç da meydana iner
    expect(groundHeight(BRAZIER_WALL.x0 - 0.1, stepHalfW(15))).toBeLessThan(groundHeight(BRAZIER_WALL.x0 - 0.1, 10));
    expect(groundHeight(TERRACE_X + 2, 0)).toBe(PODIUM_H);
    expect(groundHeight(SARCOPHAGUS[0] - 8, 0)).toBe(PODIUM_H);
    // kaidenin dışı: yanlarda yükselen sırt, kaide üst bandının altında kalır; meydan düz
    expect(groundHeight(TERRACE_X + 30, 30)).toBeCloseTo(terrainHeight(TERRACE_X + 30, 30), 6);
    expect(terrainHeight(TERRACE_X + 30, 30)).toBeGreaterThan(1);
    expect(terrainHeight(TERRACE_X + 30, 30)).toBeLessThan(PODIUM_H - 1.5);
    expect(terrainHeight(STAIR_X0 - 1, 30)).toBe(0);
    expect(terrainHeight(0, -60)).toBe(0);
  });
  it('merdiven 42 basamak; rampa yürünebilir eğimde', () => {
    let prev = 0;
    for (let x = STAIR_X0; x < TERRACE_X; x += 0.1) { const h = groundHeight(x, 0); expect(h).toBeGreaterThanOrEqual(prev - 1e-9); expect(h - prev).toBeLessThan(0.6); prev = h; }
    expect(prev).toBeCloseTo(PODIUM_H, 1);
  });
  it('meydandan kapıdan geçip lahde kadar engelsiz yürünür; duvarlar ve lahit engeldir', () => {
    // hitabet kürsüsü merdivenin ortasında: yanından dolaşılır
    expect(hit((KURSU.x0 + KURSU.x1) / 2, 0)).toBe(true);
    for (let x = WALK.spawn.x; x < HALL.x1 - SARC_PLINTH.len - 0.5; x += 0.5) { const z = x > KURSU.x0 - 1 && x < KURSU.walk + 1 ? KURSU.halfW + 1.5 : 0; expect(hit(x, z), `x=${x}`).toBe(false); }
    expect(hit(HALL.front + 0.5, 3)).toBe(true);           // geçitler arasındaki paye
    expect(hit(SARCOPHAGUS[0], 0)).toBe(true);
    expect(hit(FRONT_X + 1, MAUSOLEUM.wid / 2 - 1)).toBe(true);   // köşe sütunu
  });
});

describe('Şeref Holü (v2)', () => {
  const hit = (x: number, z: number) => allColliders().some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  it('kaynaklardaki sayılar: 9\'ar tonozlu iki galeri, 12 meşale, 27 kiriş, üç giriş, ~40 t lahit', () => {
    expect(pierXs()).toHaveLength(HALL.bays + 1); expect(HALL.bays).toBe(9);
    expect(torchPositions()).toHaveLength(12);
    expect(HALL.beams).toBe(27);
    expect(SARC_SIZE[2] / 2).toBeLessThan(HALL.window.halfW);   // fotoğraf 2: lahit pencerenin dibinde, pencereden dar
  });
  it('kaynaktaki ölçüler: hol 18 m geniş, lahit 3,45 × 1,62 m (en 1,40–1,50), her yanda yedi açıklık', () => {
    expect(HALL.nave * 2).toBe(18); expect(SARC_SIZE).toEqual([3.45, 1.62, 1.5]); expect(SARC_BOTTOM_W).toBe(1.4); expect(portalXs()).toHaveLength(7);
    expect(HALL.galleryY - HALL.floorY).toBeCloseTo(5, 6);
  });
  it('kitaplık: masanın içinden geçilmez, çevresi dolaşılır', () => {
    const c = (LIBRARY.x0 + LIBRARY.x1) / 2 - 1;
    for (const z of [-1, 0, 1]) expect(museumBlocked('muze2', c, z, WALK.radius)).toBe(true);
    for (const [x, z] of [[LIBRARY.x0 + 1, 0], [c, -2.5], [c + 2.4, -2.5], [c, 3]]) expect(museumBlocked('muze2', x, z, WALK.radius), `${x},${z}`).toBe(false);
  });
  it('sütunlu revak yapının dört yanını dolaşır ve yürünür', () => {
    const inZ = (HALL.cellaZ + COL_Z - 0.75) / 2, f = HALL.front - 2, k = HALL.x1 + 1.2 + 2;
    for (let x = f; x <= k; x += 0.5) for (const s of [-1, 1]) { expect(hit(x, s * inZ), `yan x=${x}`).toBe(false); expect(groundHeight(x, s * inZ)).toBe(PODIUM_H); }
    for (let z = -inZ; z <= inZ; z += 0.5) for (const x of [f, k]) expect(hit(x, z), `uç x=${x} z=${z}`).toBe(false);
    for (let x = HALL.front + 0.5; x < HALL.x1; x += 0.5) expect(hit(x, (HALL.halfW + HALL.cellaZ) / 2)).toBe(true);
  });
  it('holden açıklıklarla galerilere geçilir; galeri boydan boya yürünür', () => {
    for (const x of portalXs()) for (const s of [-1, 1]) for (let z = 5; z < HALL.halfW - 0.5; z += 0.25) expect(hit(x, s * z), `x=${x} z=${z}`).toBe(false);
    for (let x = HALL.x0 + 0.5; x < HALL.x1 - 0.5; x += 0.5) expect(hit(x, (HALL.pierZ + HALL.pier / 2 + HALL.halfW) / 2)).toBe(false);
    for (const [x, , z] of torchPositions()) expect(portalXs().every((p) => Math.abs(p - x) > HALL.portal.w / 2 + 0.5), `meşale ${x},${z}`).toBe(true);
  });
  it('üç geçitten de holün içine girilir', () => {
    for (const z of [-HALL.sideDoor.z, -2, 0, 2, HALL.sideDoor.z]) for (let x = HALL.front - 1; x < HALL.x0 + 2; x += 0.25) expect(hit(x, z), `z=${z} x=${x}`).toBe(false);
  });
  it('geçitler arasındaki payeler ve dış kısımlar kapalı', () => {
    for (const z of [-14, -3, 3, 14]) expect(hit((HALL.front + HALL.x0) / 2, z), `z=${z}`).toBe(true);
  });
});

describe('Atatürk ve Kurtuluş Savaşı Müzesi', () => {
  it('panorama ölçüleri ve 18 tonoz', () => {
    expect(PANORAMAS.map((p) => [p.h, p.w])).toEqual([[6, 40], [7, 30], [7, 30]]);
    for (const p of PANORAMAS) expect(arcOf(p)).toBeLessThan(Math.PI);
    expect(VAULTS).toHaveLength(18);
    expect(MUSE2.y + MUSE2.h).toBeLessThan(PODIUM_H);   // müze Şeref Holü'nün altında, kaidenin içinde
  });
  it('kapılar ve ışınlanma noktaları geçilebilir yerde; kapıda istem çıkar', () => {
    for (const d of DOORS) {
      if (d.to.level !== 'out') expect(museumBlocked(d.to.level, d.to.x, d.to.z, WALK.radius), d.id).toBe(false);
      if (d.level !== 'out') { const R = d.level === 'muze1' ? MUSE1 : MUSE2, cx = (R.x0 + R.x1) / 2; expect(museumBlocked(d.level, d.at[0] + Math.sign(cx - d.at[0]) * 1, d.at[1], WALK.radius), d.id + ' kapı önü').toBe(false); }
      expect(nearestInteract(d.level, d.at[0], d.at[1])?.kind).toBe('door');
    }
  });
  it('her müze sergisine yaklaşılabilir (yakınında yürünebilir bir nokta var)', () => {
    for (const e of EXHIBITS.filter((x) => x.level !== 'out')) {
      let ok = false; for (let a = 0; a < 6.3 && !ok; a += 0.2) for (let d = 0.5; d < e.reach && !ok; d += 0.4) { const x = e.at[0] + Math.cos(a) * d, z = e.at[2] + Math.sin(a) * d; if (!museumBlocked(e.level, x, z, WALK.radius)) ok = true; }
      expect(ok, e.id).toBe(true);
    }
  });
  it('girişten üç panorama odasına ve kitaplığa yürünür; odalar birbirine taşmaz', () => {
    const go = DOORS.find((d) => d.id === 'muze1-ileri')!.to, st = 0.25, seen = new Set<string>(), q: [number, number][] = [[Math.round(go.x / st), Math.round(go.z / st)]];
    while (q.length) { const [i, j] = q.pop()!, k = `${i},${j}`; if (seen.has(k) || museumBlocked('muze2', i * st, j * st, WALK.radius)) continue; seen.add(k); q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
    const at = (x: number, z: number) => seen.has(`${Math.round(x / st)},${Math.round(z / st)}`);
    for (const p of PANORAMAS) { expect(at(p.c[0], p.c[1] + Math.cos(p.theta) * 5), p.id).toBe(true); expect(at(p.c[0], p.c[1] + Math.cos(p.theta) * (p.r - 2)), p.id + ' maket').toBe(false); }
    expect(at(LIBRARY.x0 + 3, 2.5)).toBe(true);
    for (const v of VAULTS) expect(at(v.c[0], v.c[1]), 'tonoz ' + v.i).toBe(true);
    const [a, , c] = PANORAMAS; expect(c.c[0] - a.c[0]).toBeGreaterThan(a.r + c.r);
    for (const p of PANORAMAS) { expect(p.r + CORR).toBeLessThan(INNER.z1); expect(p.c[0] + p.r).toBeLessThan(LIBRARY.x0); expect(p.c[0] - p.r).toBeGreaterThan(INNER.x0); }
  });
  it('lahit holün sonundaki nişte', () => { expect(SARCOPHAGUS[0]).toBeGreaterThan(HALL.x1 - HALL.niche.depth); });
});

describe('Görev: bayrağı lahde ört', () => {
  it('sehpa ve lahit yürünebilir yerden erişilir; adımlar sırayla çıkar', () => {
    expect(questInteract('start', FLAG_STAND[0], FLAG_STAND[2])?.id).toBe('quest:pick');
    expect(questInteract('start', SARCOPHAGUS[0] - 3, 0)).toBeNull();
    expect(questInteract('carrying', FLAG_STAND[0], FLAG_STAND[2])).toBeNull();
    expect(questInteract('carrying', SARCOPHAGUS[0] - 3, 0)?.id).toBe('quest:drape');
    expect(questInteract('done', SARCOPHAGUS[0] - 3, 0)).toBeNull();
    const blocked = allColliders().some(([x0, z0, x1, z1]) => FLAG_STAND[0] > x0 - 0.5 && FLAG_STAND[0] < x1 + 0.5 && FLAG_STAND[2] > z0 - 0.5 && FLAG_STAND[2] < z1 + 0.5);
    expect(blocked).toBe(false);
    const sx = HALL.x1 - SARC_PLINTH.len - WALK.radius - 0.1;   // kaidenin önü
    expect(questInteract('carrying', sx, 0)?.id).toBe('quest:drape');
    expect(allColliders().some(([x0, z0, x1, z1]) => sx > x0 - WALK.radius && sx < x1 + WALK.radius && 0 > z0 - WALK.radius && 0 < z1 + WALK.radius)).toBe(false);
  });
});

describe('Anıtkabir verisi (ortak şema)', () => {
  it('şema alanları ve her nokta için hotspot + kamera pozu var', () => {
    expect(data.id).toBe('ankara-anitkabir');
    expect(data.type).toBe('monument');
    expect(data.coordinates).toEqual([32.8375, 39.9255]);
    expect(data.lodConfig).toEqual({ near: 20000, mid: 5000, far: 500 });
    expect(data.interactions).toEqual(['orbit', 'zoom', 'info-panel']);
    for (const p of data.metadata.points) { expect(HOTSPOTS[p.id], p.id).toBeDefined(); expect(POSES[p.id], p.id).toBeDefined(); }
  });
});

describe('Müze vitrinleri', () => {
  it('eşyalar vitrinin içinde kalır, kumaşa gömülmez', () => {
    for (const k of ['baston', 'sofra', 'esya', 'hediye'] as const) for (const g of Object.values(showcaseGeo(k))) {
      g.computeBoundingBox(); const b = g.boundingBox!;
      expect(Math.max(-b.min.x, b.max.x), k).toBeLessThan(1.55); expect(Math.max(-b.min.z, b.max.z), k).toBeLessThan(0.65);
      expect(b.min.y, k).toBeGreaterThan(-0.021); expect(b.max.y, k).toBeLessThan(1.25);
      expect(g.attributes.position.count / 3, k).toBeLessThan(16000);
    }
  });
});
