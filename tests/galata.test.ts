import { describe, expect, it } from 'vitest';
import * as S from '../src/app/games/galata/StaircaseMechanic';
import * as F from '../src/app/games/galata/firstPerson';
import { CRESTS, DUNGEON, WALK_Z, inBeam, trackBeam, type V3 } from '../src/app/games/galata/dungeon';
import { VIEWPOINTS, bearingOf, distanceOf, isWater, toLocal } from '../src/app/games/galata/panorama';
import { EXHIBITS, nearestExhibit } from '../src/app/games/galata/exhibits';
import * as M from '../src/app/games/galata/meydan';
import { CHAPTERS, CHAPTER_LABEL, useGalata } from '../src/app/games/galata/store';

describe('Galata: sarmal merdiven (yürüyerek çıkma)', () => {
  it('yükseklik açıyla artar, basamaklıdır ve tepede durur', () => {
    let prev = -1;
    for (let th = 0; th <= S.TOP_THETA; th += 0.05) { const y = S.floorAt(th); expect(y).toBeGreaterThanOrEqual(prev); prev = y; }
    expect(S.floorAt(S.TOP_THETA)).toBeCloseTo(S.TOP_Y, 5); expect(S.floorAt(S.TOP_THETA + 5)).toBeCloseTo(S.TOP_Y, 5); expect(S.floorAt(-1)).toBe(0);
  });
  it('açı tur atınca da kesintisiz izlenir; uçlarda sınırlanır', () => {
    let th = 0.1; const r = 2.6;
    for (let k = 1; k <= 200; k++) { const a = 0.1 + k * 0.1; th = S.unwrap(th, Math.cos(a) * r, Math.sin(a) * r); }
    expect(th).toBeCloseTo(0.1 + 200 * 0.1, 5);
    expect(S.clampTheta(-3)).toBeGreaterThan(-0.5); expect(S.clampTheta(999)).toBeLessThan(S.TOP_THETA + 0.5);
  });
  it('çıkmak nefes harcar; durunca dolar, pencere önünde daha hızlı; nefes bitince yavaşlar ama durmaz', () => {
    let b = 1; for (let i = 0; i < 50; i++) b = S.breathStep(b, 0.2, true, false, 0.1);
    expect(b).toBeLessThan(0.1); expect(S.speedFactor(b)).toBeGreaterThan(0.25); expect(S.speedFactor(1)).toBe(1);
    const rest = S.breathStep(0.2, 0, false, false, 1), win = S.breathStep(0.2, 0, false, true, 1);
    expect(rest).toBeGreaterThan(0.2); expect(win).toBeGreaterThan(rest);
    expect(S.breathStep(0.5, 0, true, true, 1)).toBe(0.5);   // yürürken dolmaz
  });
  it('her pencere bir sahanlıkta, merdivenin içinde ve kaynaklı', () => {
    expect(S.WINDOWS.length).toBe(S.TURNS - 1);
    for (const w of S.WINDOWS) { expect(w.theta).toBeGreaterThan(0); expect(w.theta).toBeLessThan(S.TOP_THETA); expect(S.atWindow(w.theta, w)).toBe(true); expect(w.source.url).toMatch(/^https:/); }
  });
});

describe('Galata: birinci şahıs hareket ve bakış', () => {
  it('ileri, bakılan yöne gider; sağa adım dik yöne; çapraz hızlanmaz', () => {
    const [x, z] = F.walk([0, 0], 0, 1, 0, 2, 1); expect(x).toBeCloseTo(0); expect(z).toBeCloseTo(-2);
    const [x2, z2] = F.walk([0, 0], 0, 0, 1, 2, 1); expect(x2).toBeCloseTo(2); expect(z2).toBeCloseTo(0);
    const [x3, z3] = F.walk([0, 0], 1.1, 1, 1, 2, 1); expect(Math.hypot(x3, z3)).toBeCloseTo(2, 5);
  });
  it('alanlar ve engeller', () => {
    expect(F.clampTo({ kind: 'rect', minX: -1, maxX: 1, minZ: -2, maxZ: 2 }, [5, -9])).toEqual([1, -2]);
    const [rx, rz] = F.clampTo({ kind: 'ring', rMin: 8, rMax: 9 }, [3, 0]); expect(Math.hypot(rx, rz)).toBeCloseTo(8);
    const [px, pz] = F.pushOut([0.1, 0], [{ x: 0, z: 0, r: 1 }]); expect(Math.hypot(px, pz)).toBeCloseTo(1);
  });
  it('bakış serbest: yaw sınırsız, pitch yalnızca boyun sınırında; hedefe bakış ölçülür', () => {
    expect(F.clampPitch(3)).toBe(F.PITCH_LIMIT); expect(F.clampPitch(-3)).toBe(-F.PITCH_LIMIT);
    expect(F.lookError([0, 1.6, 0], 0, 0, [0, 1.6, -5])).toBeCloseTo(0, 5);
    expect(F.lookError([0, 1.6, 0], Math.PI, 0, [0, 1.6, -5])).toBeCloseTo(Math.PI, 5);
    expect(F.yawError([0, 0], -Math.PI / 2, [10, 0])).toBeCloseTo(0, 5);
  });
});

describe('Galata: zindan feneri', () => {
  const eye: V3 = [0, DUNGEON.eye, WALK_Z[0]];
  const aimAt = (p: V3): V3 => { const d = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]]; const l = Math.hypot(...d); return d.map((x) => x / l) as V3; };
  it('armalar duvarlarda ve geçidin içinde', () => {
    for (const c of CRESTS) { expect(Math.abs(c.pos[0])).toBeLessThanOrEqual(DUNGEON.wid / 2); expect(Math.abs(c.pos[2])).toBeLessThanOrEqual(DUNGEON.len / 2); }
  });
  it('fener armaya tutulunca 1,2 sn sonra bulunur; başka yöne tutulunca bulunmaz', () => {
    const c = CRESTS[0];
    expect(inBeam(eye, aimAt(c.pos), c.pos)).toBe(true);
    let hold: Record<string, number> = {}, found: string[] = [];
    for (let i = 0; i < 20; i++) { const r = trackBeam(hold, found, eye, aimAt(c.pos), 0.05); hold = r.hold; found = [...found, ...r.newly]; }
    expect(found).toEqual([]);
    for (let i = 0; i < 6; i++) { const r = trackBeam(hold, found, eye, aimAt(c.pos), 0.05); hold = r.hold; found = [...found, ...r.newly]; }
    expect(found).toContain(c.id);
    expect(trackBeam({}, [], eye, [0, 0, 1], 5).newly).toEqual([]);
  });
});

describe('Galata: teras panoraması', () => {
  it('yönler gerçek konumlarla uyumlu', () => {
    const b = Object.fromEntries(VIEWPOINTS.map((v) => [v.id, bearingOf(v.coord)]));
    expect(b.ayasofya).toBeGreaterThan(150); expect(b.ayasofya).toBeLessThan(175);     // güney-güneydoğu
    expect(b.suleymaniye).toBeGreaterThan(205); expect(b.suleymaniye).toBeLessThan(235); // güneybatı
    expect(b['kiz-kulesi']).toBeGreaterThan(90); expect(b['kiz-kulesi']).toBeLessThan(110); // doğu
    expect(b.bogaz).toBeGreaterThan(40); expect(b.bogaz).toBeLessThan(75);              // kuzeydoğu
    const sorted = Object.values(b).sort((x, y) => x - y);
    for (let i = 1; i < sorted.length; i++) expect(sorted[i] - sorted[i - 1]).toBeGreaterThan(30);
    for (const v of VIEWPOINTS) { expect(distanceOf(v.coord)).toBeGreaterThan(1000); expect(distanceOf(v.coord)).toBeLessThan(4000); }
  });
  it('su maskesi: kule ve camiler karada, Kız Kulesi adacığında (çevresi su), Boğaz ve Haliç suda', () => {
    expect(isWater(0, 0)).toBe(false);
    expect(isWater(...toLocal(VIEWPOINTS[0].coord))).toBe(false);
    expect(isWater(...toLocal(VIEWPOINTS[1].coord))).toBe(false);
    const [kx, kz] = toLocal(VIEWPOINTS[2].coord);
    expect(isWater(kx, kz)).toBe(false);   // gerçek kıyı çizgisinde kule kendi adacığında
    for (const [a, b] of [[-100, 0], [100, 0], [0, -100], [0, 100]]) expect(isWater(kx + a, kz + b)).toBe(true);
    expect(isWater(...toLocal(VIEWPOINTS[3].coord))).toBe(true);
    expect(isWater(...toLocal([28.9711, 41.0168]))).toBe(false);   // Eminönü, Yeni Cami
    expect(isWater(...toLocal([28.973, 41.0205]))).toBe(true);    // Haliç ağzı (Galata Köprüsü)
    expect(isWater(...toLocal([28.96, 41.03]))).toBe(true);       // Haliç, Kasımpaşa açığı (kuzeybatıya kıvrılır)
  });
});

describe('Galata: sergi', () => {
  it('dört vitrin eşit aralıklı; yalnızca dinlenmemiş vitrine kilitlenir', () => {
    expect(EXHIBITS).toHaveLength(4);
    expect(nearestExhibit(EXHIBITS[0].angle + 0.1, [])?.id).toBe(EXHIBITS[0].id);
    expect(nearestExhibit(EXHIBITS[0].angle + 0.1, [EXHIBITS[0].id])).toBeNull();
    expect(nearestExhibit(EXHIBITS[0].angle + Math.PI / 4, [])).toBeNull();
  });
});

describe('Galata: meydan (kuledibi sokakları)', () => {
  const near = (a: F.XZ, b: F.XZ, eps = 1e-6) => Math.hypot(a[0] - b[0], a[1] - b[1]) < eps;
  const walkable = (p: F.XZ) => near(M.clampMeydan(p), p);
  it('meydan ve sokak içindeki noktalar olduğu gibi kalır; dışarıdakiler içeri çekilir', () => {
    expect(walkable([12, 12])).toBe(true);
    for (const st of M.STREETS) { expect(walkable(M.fromStreet(st, st.length * 0.6, 0))).toBe(true); expect(walkable(M.fromStreet(st, st.length * 0.6, st.width / 2 - 0.5))).toBe(true); }
    const st = M.STREETS[0], out = M.fromStreet(st, 50, st.width / 2 + 3), c = M.clampMeydan(out);
    expect(walkable(c)).toBe(true); expect(Math.abs(M.toStreet(st, c).t)).toBeLessThanOrEqual(st.width / 2);
    const far = M.clampMeydan([300, 300]); expect(walkable(far)).toBe(true); expect(Math.hypot(...far)).toBeLessThan(120);
    for (const st of M.STREETS) expect(M.toStreet(st, M.clampMeydan(M.fromStreet(st, st.length + 20, 0))).s).toBeLessThanOrEqual(st.length);   // sokak sonu kapalı
  });
  it('kule gövdesinden dışarı iter', () => {
    for (const p of [[0, 0], [3, -2], [-5, 4], [0, M.TOWER_BASE_R]] as F.XZ[]) expect(Math.hypot(...M.clampMeydan(p))).toBeGreaterThan(M.TOWER_BASE_R);
  });
  it('sokaktan meydana geçiş süreklidir (sıçrama yok)', () => {
    for (const st of M.STREETS) for (const t of [-st.width / 2 + 0.6, 0, st.width / 2 - 0.6]) {
      let prev = M.clampMeydan(M.fromStreet(st, 60, t));
      for (let s = 60; s >= 12; s -= 0.25) { const c = M.clampMeydan(M.fromStreet(st, s, t)); expect(Math.hypot(c[0] - prev[0], c[1] - prev[1])).toBeLessThan(0.3); prev = c; }
    }
    // meydan duvarına yaslanıp (dışa doğru iterek) sokak ağızlarının önünden yürürken: her karede adım boyundan fazla sıçrama yok
    let q: F.XZ = [0, -23];
    for (let i = 0; i < 4000; i++) {
      const r = Math.hypot(...q), step = 0.07, push: F.XZ = [q[0] + (-q[1] / r + q[0] / r * 0.5) * step, q[1] + (q[0] / r + q[1] / r * 0.5) * step], c = M.clampMeydan(push);
      expect(Math.hypot(c[0] - q[0], c[1] - q[1])).toBeLessThan(step * 1.5); q = c;   // köşede duvar boyunca kayma payı
    }
  });
  it('dükkân cepheleri sokağa / meydanın ortasına bakar; duruş noktaları yürünebilir', () => {
    expect(M.SHOPS.length).toBeGreaterThanOrEqual(M.SHOPS_TO_SEE);
    expect(new Set(M.SHOPS.map((s) => s.id)).size).toBe(M.SHOPS.length);
    for (const sh of M.SHOPS) {
      const { pos, normal, stand } = M.shopPose(sh);
      expect(Math.hypot(...normal)).toBeCloseTo(1, 6);
      expect(walkable(stand)).toBe(true);
      expect(Math.hypot(stand[0] - pos[0], stand[1] - pos[1])).toBeLessThan(M.SHOP_REACH);
      if (sh.street === 'meydan') { expect(normal[0] * -pos[0] + normal[1] * -pos[1]).toBeGreaterThan(0); continue; }   // merkeze doğru
      const st = M.streetById(sh.street), axis = M.fromStreet(st, sh.s, 0);
      expect(normal[0] * (axis[0] - pos[0]) + normal[1] * (axis[1] - pos[1])).toBeGreaterThan(0);   // sokak eksenine doğru
      expect(sh.s).toBeLessThan(st.length);
      expect(sh.source.url).toMatch(/^https:\/\//);
    }
  });
  it('gerçek işletmeler: cepheler üst üste binmez, adı ve türü olur; kahvehanenin boş masalarına yürünür', () => {
    expect(M.SHOPS.length).toBeGreaterThan(100);
    const P = M.SHOPS.map((sh) => ({ sh, p: M.shopPose(sh).pos }));
    for (const [i, a] of P.entries()) { expect(a.sh.name.trim()).toBeTruthy(); expect(a.sh.text.length).toBeGreaterThan(20); for (const b of P.slice(i + 1)) expect(Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]), `${a.sh.id} ↔ ${b.sh.id}`).toBeGreaterThan(4.4); }
    expect(M.CAFE_SEATS.length).toBe(2);
    for (const i of [0, 1]) { const s = M.seatPose(i); expect(walkable([s.x, s.z])).toBe(true); }
  });
  it('duruş noktasından vitrine bakınca dükkân seçilir', () => {
    for (const sh of M.SHOPS) {
      const { pos, stand } = M.shopPose(sh), yaw = Math.atan2(-(pos[0] - stand[0]), -(pos[1] - stand[1]));
      expect(F.lookError([stand[0], 1.62, stand[1]], yaw, 0, [pos[0], 1.6, pos[1]])).toBeLessThan(M.SHOP_LOOK);
    }
  });
  it('başlangıç yürünebilir, kuleye bakar; kapıya yürünerek ulaşılır', () => {
    const p: F.XZ = [M.MEYDAN_SPAWN.x, M.MEYDAN_SPAWN.z];
    expect(walkable(p)).toBe(true);
    expect(F.yawError(p, M.MEYDAN_SPAWN.yaw, [0, 0])).toBeLessThan(0.01);
    expect(Math.hypot(p[0] - M.TOWER_DOOR[0], p[1] - M.TOWER_DOOR[1])).toBeGreaterThan(M.TOWER_DOOR_REACH * 5);   // başlar başlamaz içeri girilmez
    // kapıya doğru yürü (her adımda sıkıştırarak)
    let q = p, reached = false;
    for (let i = 0; i < 2000 && !reached; i++) {
      const yaw = Math.atan2(-(M.TOWER_DOOR[0] - q[0]), -(M.TOWER_DOOR[1] - q[1]));
      q = M.clampMeydan(F.walk(q, yaw, 1, 0, 1.4, 0.05));
      reached = Math.hypot(q[0] - M.TOWER_DOOR[0], q[1] - M.TOWER_DOOR[1]) < M.TOWER_DOOR_REACH;
    }
    expect(reached).toBe(true);
    expect(walkable(M.TOWER_DOOR)).toBe(true);
  });
});

describe('Galata: bölüm sırası', () => {
  it('oyun dışarıda başlar: giriş → meydan → kat → … → son', () => {
    expect(CHAPTERS).toEqual(['giris', 'meydan', 'kat', 'zindan', 'merdiven', 'sergi', 'teras', 'son']);
    for (const c of CHAPTERS) expect(CHAPTER_LABEL[c]).toBeTruthy();
  });
  it('dükkânlar sayılır, tekrar sayılmaz; baştan başlayınca sıfırlanır', () => {
    const s = useGalata.getState();
    s.restart(); s.seeShop('simit'); s.seeShop('simit'); s.seeShop('kahve');
    expect(useGalata.getState().shops).toEqual(['simit', 'kahve']);
    s.setChapter('meydan'); expect(useGalata.getState().chapter).toBe('meydan');
    s.setChapter('zindan'); s.setChapter('meydan'); expect(useGalata.getState().reached).not.toBe('meydan');   // ulaşılan bölüm geri gitmez
    s.restart(); expect(useGalata.getState().shops).toEqual([]); expect(useGalata.getState().chapter).toBe('giris');
  });
});

describe('Galata: bölüm başlangıcı (spawn)', () => {
  it('meydana geçişte oyuncu kapıdan uzakta başlar; eski konum kapıya düşmez', async () => {
    const { fp, spawn } = await import('../src/app/games/galata/Player');
    for (const from of ['teras', 'zindan', 'sergi'] as const) {
      spawn(from); spawn('meydan');
      expect(Math.hypot(fp.x - M.TOWER_DOOR[0], fp.z - M.TOWER_DOOR[1])).toBeGreaterThan(M.TOWER_DOOR_REACH * 5);
      expect(fp.x).toBeCloseTo(M.MEYDAN_SPAWN.x); expect(fp.z).toBeCloseTo(M.MEYDAN_SPAWN.z);
    }
  });
});

describe('Galata: kule katları', () => {
  it('-1 … 8 her kat bir kez; kimlikler benzersiz; 0. kattan meydana kapı var', async () => {
    const F = await import('../src/app/games/galata/floors');
    expect(F.FLOORS.map((f) => f.n)).toEqual([-1, 0, 1, 2, 3, 4, 5, 6, 7, 8]);
    const ids = F.FLOORS.flatMap((f) => f.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(F.floorDef(0).items.some((i) => i.kind === 'kapi' && i.to === 'meydan')).toBe(true);
    for (const f of F.FLOORS) for (const it of f.items) {
      expect(it.angle !== undefined || it.at !== undefined).toBe(true);
      const [x, z] = F.itemPos(it); expect(Math.hypot(x, z)).toBeLessThan(it.kind === 'amfora' ? F.ROOM_R + 1 : F.ROOM_R);   // amforalar nişin içinde
      if (it.kind !== 'kapi' && !it.decor) expect(it.text).toBeTruthy();
    }
  });
  it('asansör önündeki başlangıç noktası yürünebilir ve eşyaların içinde değil', async () => {
    const F = await import('../src/app/games/galata/floors');
    const { fp, spawn } = await import('../src/app/games/galata/Player');
    spawn('kat');
    expect(Math.hypot(fp.x, fp.z)).toBeLessThan(F.ROOM_R - 0.5);
    for (const f of F.FLOORS.filter((k) => k.n !== 8)) { const [x, z] = F.clampFloor(f, [fp.x, fp.z]); expect(Math.hypot(x - fp.x, z - fp.z), `${f.n}. kat`).toBeLessThan(1e-9); }
  });
  it('her eşyaya yürünerek inceleme mesafesine varılır, engellerin içinden geçilmez', async () => {
    const K = await import('../src/app/games/galata/floors');
    for (const f of K.FLOORS.filter((k) => k.n !== 8)) {
      // asansörün önünden başlayıp yürünebilen her yeri dolaş (0,15 m ızgara)
      const step = 0.15, key = (x: number, z: number) => `${Math.round(x / step)},${Math.round(z / step)}`, seen = new Map<string, F.XZ>(), queue: F.XZ[] = [[0.9, K.ELEVATOR_POS[1] + 1]];
      while (queue.length) { const [x, z] = queue.pop()!; const k = key(x, z); if (seen.has(k)) continue; seen.set(k, [x, z]);
        for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) { const q: F.XZ = [Math.round((x + dx) / step) * step, Math.round((z + dz) / step) * step], c = K.clampFloor(f, q); if (Math.hypot(c[0] - q[0], c[1] - q[1]) < 1e-6) queue.push(q); } }
      const pts = [...seen.values()];
      for (const it of f.items.filter((i) => !i.decor)) { const [ix, iz] = K.itemPos(it); expect(pts.some(([x, z]) => Math.hypot(ix - x, iz - z) < K.ITEM_REACH), `${f.n}: ${it.id}`).toBe(true); }
      expect(pts.some(([x, z]) => Math.hypot(K.ELEVATOR_POS[0] - x, K.ELEVATOR_POS[1] - z) < K.ELEVATOR_REACH)).toBe(true);
      // içine yürünen nişler gerçekten yürünebilir
      for (const n of f.niches.filter((k) => k.y0 === 0 && !(f.n === 4 && k.uc === 'kemer' && k.depth > 2.4))) expect(pts.some(([x, z]) => x * Math.cos(n.a) + z * Math.sin(n.a) > K.ROOM_R + 0.25 && Math.abs(-x * Math.sin(n.a) + z * Math.cos(n.a)) < n.w / 2), `${f.n}: niş ${Math.round(n.a * 57.3)}`).toBe(true);
      for (const [x, z] of pts) for (const c of K.obstacles(f).circles) expect(Math.hypot(x - c.x, z - c.z)).toBeGreaterThan(c.r - 1e-6);
    }
  });
  it('kat ve görülen eşyalar tutulur, baştan başlayınca sıfırlanır', () => {
    const s = useGalata.getState();
    s.restart(); s.setFloor(4); s.seeFloorItem('x'); s.seeFloorItem('x');
    expect(useGalata.getState().floor).toBe(4); expect(useGalata.getState().floorSeen).toEqual(['x']);
    s.restart(); expect(useGalata.getState().floor).toBe(0); expect(useGalata.getState().floorSeen).toEqual([]);
  });
});

describe('Galata: 8. kat salonu ve teras tek mekân', () => {
  it('asansörden her açık kapıya, oradan terasa ve geri yürünür; konum hiç sıçramaz', async () => {
    const H = await import('../src/app/games/galata/hall');
    const { TERRACE_DOORS } = await import('../src/app/games/galata/floors');
    for (const a of TERRACE_DOORS) for (const off of [0, 0.4]) {
      let p: F.XZ = [Math.cos(a) * 4 - Math.sin(a) * off, Math.sin(a) * 4 + Math.cos(a) * off];
      const step = 0.05, go = (dir: number, n: number) => {
        for (let k = 0; k < n; k++) {
          const q = H.clampHall([p[0] + Math.cos(a) * dir * step, p[1] + Math.sin(a) * dir * step]);
          expect(Math.hypot(q[0] - p[0], q[1] - p[1])).toBeLessThan(0.2);
          expect(Math.abs(H.hallGround(...q) - H.hallGround(...p))).toBeLessThan(0.1);
          p = q;
        }
      };
      go(1, 100); expect(Math.hypot(...p)).toBeCloseTo(H.TERRACE_WALK[1]); expect(H.hallGround(...p)).toBe(0);
      go(-1, 100); expect(Math.hypot(...p)).toBeLessThan(H.HALL_WALK); expect(H.hallGround(...p)).toBe(H.HALL_STEP);
    }
  });
  it('camlı kemerden ve duvardan geçilmez', async () => {
    const H = await import('../src/app/games/galata/hall');
    for (const a of H.ARCHES.filter((x) => !H.isDoor(x)).concat(Math.PI / 2)) {
      let p: F.XZ = [Math.cos(a) * 5, Math.sin(a) * 5];
      for (let k = 0; k < 100; k++) p = H.clampHall([p[0] + Math.cos(a) * 0.05, p[1] + Math.sin(a) * 0.05]);
      expect(Math.hypot(...p)).toBeCloseTo(H.HALL_WALK);
    }
  });
});

describe('Galata: içi boş şehir ve yollar', () => {
  const yukle = async (f: string) => { const { readFileSync } = await import('fs'), b = readFileSync('public/galata-kulesi/' + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
  it('binalar yakından uzağa sıralı, bildirilen yarıçaplar veriye uyar', async () => {
    const O = await import('../src/app/games/galata/OsmCity'), list = O.parseFootprints(await yukle('galata-binalar.bin'));
    expect(list.length).toBeGreaterThan(50000);
    const orta = (f: { pts: [number, number][] }) => Math.hypot(f.pts.reduce((a, q) => a + q[0], 0) / f.pts.length, f.pts.reduce((a, q) => a + q[1], 0) / f.pts.length);
    for (const blocks of [500, 1100]) expect(Math.abs(orta(list[O.cityCount(blocks) - 1]) - O.cityRadius(blocks))).toBeLessThan(60);
    expect(orta(list[list.length - 1])).toBeLessThan(O.OSM_R + 60);
  });
  it('kuleden görünen duvarlar kalır, arkası dönük olanlar üretilmez', async () => {
    const { buildCity } = await import('../src/app/games/galata/OsmCity');
    const kutu = { pts: [[400, -10], [420, -10], [420, 10], [400, 10]] as [number, number][], h: 15 };
    const n = (eye: number) => { const out: number[][] = []; for (const s of buildCity([kutu], () => false, eye)) for (const g of s.walls) if (g) for (let i = 0; i < g.attributes.position.count; i += 4) out.push([Math.round(g.attributes.normal.getX(i)), Math.round(g.attributes.normal.getZ(i))]); return out; };
    expect(n(9)).toEqual([[-1, 0]]);   // yalnız kuleye bakan yüz
    expect(n(1e6)).toHaveLength(4);
  });
  it('yollar çözülür, şeritler sudan geçmez ve araziye oturur', async () => {
    const R = await import('../src/app/games/galata/Roads'), { terrainY } = await import('../src/app/games/galata/Skyline'), roads = R.parseRoads(await yukle('galata-yollar.bin'));
    expect(roads.length).toBeGreaterThan(5000); for (const y of roads) { expect(y.k).toBeLessThan(4); expect(y.p.length).toBeGreaterThan(1); }
    const P = R.buildRoads(roads.slice(0, 400), 3000).attributes.position; for (let i = 0; i < P.count; i += 7) expect(P.getY(i) - terrainY(P.getX(i), P.getZ(i))).toBeGreaterThan(0.3);
  });
});

describe('Galata: 3B dükkânlar', () => {
  it('her türün cephesi ve içi dosyada vardır', async () => {
    const { existsSync } = await import('fs'), M2 = await import('../src/app/games/galata/meydan'), S = await import('../src/app/games/galata/dukkanPlani');
    for (const k of Object.keys(M2.TURLER)) expect(S.DUZEN[k as keyof typeof S.DUZEN], k).toBeTruthy();
    for (const [ics] of Object.values(S.DUZEN)) for (const t of ics) for (const e of ['glb', 'webp']) expect(existsSync(`public/galata-kulesi/dukkan/ic-${t}.${e}`), t).toBe(true);
    for (const f of ['dukkan/cephe.glb', 'dukkan/onden.webp', 'agac/agac.glb', 'agac/agac-atlas.webp', 'agac/yaprak.webp']) expect(existsSync('public/galata-kulesi/' + f), f).toBe(true);
  });
  it('tekrar yok: komşuların içi, rengi ve tentesi farklı; hiçbir iki dükkân aynı bileşimde değil', async () => {
    const S = await import('../src/app/games/galata/dukkanPlani'), P = S.dukkanPlani();
    expect(P.length).toBeGreaterThan(120);
    for (const [i, a] of P.entries()) for (const b of P.slice(i + 1)) {
      if (S.yanYana(a.sh, b.sh)) { const ad = `${a.sh.name} + ${b.sh.name}`; expect(a.ic, ad).not.toBe(b.ic); expect(a.boya, ad).not.toBe(b.boya); if (a.tente !== null) expect(a.tente, ad).not.toBe(b.tente); }
      expect(`${a.ic} ${a.ayna} ${a.cephe} ${a.boya}`, `${a.sh.name} = ${b.sh.name}`).not.toBe(`${b.ic} ${b.ayna} ${b.cephe} ${b.boya}`);
    }
    // aynı türün tasarımları dengeli dağılır
    for (const [k, [ics]] of Object.entries(S.DUZEN)) { const n = ics.map((t) => P.filter((p) => p.sh.kind === k && p.ic === t).length); if (ics.length > 1 && n.reduce((x, y) => x + y) >= ics.length * 2) expect(Math.min(...n), k).toBeGreaterThan(0); }
    expect(new Set(P.map((p) => p.ic)).size).toBe(S.IC.length);   // her tasarım kullanılıyor
    expect(S.dukkanPlani()).toEqual(P);                             // her açılışta aynı
  });
});
