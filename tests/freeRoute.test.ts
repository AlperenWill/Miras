import { describe, expect, it } from 'vitest';
import { freePos, freeStep, inputDir, makeRoute, roamCollider, roamPos, roamStep, type Roam } from '../src/app/games/shared/route';

describe('Rota koridorunda serbest yürüyüş', () => {
  const R = makeRoute([[0, 0], [0, -20], [20, -20]], () => 0);
  it('rota yönünde ilerler, yana sapar ama koridordan çıkmaz', () => {
    const st = { s: 5, o: 0 };
    freeStep(R.routeAt, R.ROUTE_LEN, st, 0, -2, 3); expect(st.s).toBeCloseTo(7); expect(st.o).toBeCloseTo(0);   // ileri (−z)
    freeStep(R.routeAt, R.ROUTE_LEN, st, 10, 0, 3); expect(Math.abs(st.o)).toBe(3);                         // yana: sınırda durur
    const p = freePos(R.routeAt, st.s, st.o); expect(Math.hypot(p[0], p[2] + 7)).toBeCloseTo(3);
  });
  it('bakış yönüne göre giriş: ileri bakış −z, sağa adım +x', () => {
    const f = inputDir(0, 1, 0)!; expect(f[0]).toBeCloseTo(0); expect(f[1]).toBeCloseTo(-1);
    const r = inputDir(0, 0, 1)!; expect(r[0]).toBeCloseTo(1); expect(r[1]).toBeCloseTo(0);
    expect(inputDir(0, 0, 0)).toBeNull();
  });
});

describe('Sınırsız gezinti (görünmez koridor duvarı yok)', () => {
  const R = makeRoute([[0, 0], [0, -20], [20, -20]], () => 0);
  it('çarpışma yokken rotadan 3 m’den çok uzaklaşabilir; s en yakın rota noktasını izler', () => {
    const st: Roam = { s: 5, o: 0 };
    for (let i = 0; i < 12; i++) roamStep(R.routeAt, R.ROUTE_LEN, st, 1, 0);
    const p = roamPos(R.routeAt, st); expect(p[0]).toBeCloseTo(12); expect(p[2]).toBeCloseTo(-5);
    expect(st.s).toBeCloseTo(5); expect(Math.abs(st.o)).toBeCloseTo(12);
  });
  it('engel varsa durur, rota şeridinde (boyalı kapı) geçer', () => {
    const wallX = 2;   // x = 2'de duvar
    roamCollider.impl = { ready: () => true, ground: () => 0,
      step: (p, dx, dz) => { if ((p.x < wallX) !== (p.x + dx < wallX)) return false; p.x += dx; p.z += dz; return true; },
      slide: (p, dx, dz) => { if ((p.x < wallX) !== (p.x + dx < wallX)) { p.z += dz; return Math.abs(dz) > 0; } p.x += dx; p.z += dz; return true; } };
    try {
      const off: Roam = { s: 5, o: 0 }; roamStep(R.routeAt, R.ROUTE_LEN, off, 1.5, 0); roamStep(R.routeAt, R.ROUTE_LEN, off, 1, 0);
      expect(roamPos(R.routeAt, off)[0]).toBeCloseTo(1.5);   // şeridin dışında duvar geçilmez
      const RR = makeRoute([[0, 0], [10, 0]], () => 0), on: Roam = { s: 1.5, o: 0 };
      roamStep(RR.routeAt, RR.ROUTE_LEN, on, 1, 0); expect(roamPos(RR.routeAt, on)[0]).toBeCloseTo(2.5);   // rota duvarı keser: kapıdan geçilir
    } finally { roamCollider.impl = null; }
  });
});
