import { describe, expect, it } from 'vitest';
import { BIGS, BOUNDS, BRIDGE, CHAINS, EYE, HALL, KECI, LENS, MARDIN_S, SPOTS, START, TARGETS, TOWERS, WALLS, YK, aimedTarget, floorAt, inCity, inSur, move, section, terrain, toWorld, wallOf, type V3 } from '../src/app/games/diyarbakirsur/site';

const step = (x: number, y: number, z: number, dx: number, dz: number) => { let v: number | null = y; for (let k = 1; k <= 4 && v !== null; k++) v = floorAt(x + (dx * k) / 4, z + (dz * k) / 4, v); return v; };
const key = (x: number, y: number, z: number) => `${Math.round(x)},${Math.round(z)},${Math.round(y / 2.5)}`;
const S0: V3 = [START.at[0], terrain(...START.at), START.at[1]];
/** Kentin güney kenarında 1 m'lik ızgarada, her katı ayrı sayarak yayılım */
const near = (() => { const seen = new Map<string, V3>(), q: V3[] = [S0]; seen.set(key(...S0), S0);
  while (q.length) { const [x, y, z] = q.pop()!; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = z + dz; if (a < -450 || a > 560 || b < 470 || b > 770) continue; const v = step(x, y, z, dx, dz); if (v === null) continue; const k = key(a, v, b); if (seen.has(k)) continue; const p: V3 = [a, v, b]; seen.set(k, p); q.push(p); } }
  return (x: number, y: number, z: number, r = 1.5) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -1; k <= 1; k++) { const p = seen.get(`${Math.round(x) + i},${Math.round(z) + j},${Math.round(y / 2.5) + k}`); if (p && Math.hypot(p[0] - x, p[2] - z) <= r && Math.abs(p[1] - y) < 0.8) return true; } return false; }; })();
/** Uzak duraklar için hedefe yönelen arama */
function far(to: V3) { const B: V3[][] = [], seen = new Set<string>([key(...S0)]); const put = (p: V3) => { const h = Math.floor(Math.hypot(p[0] - to[0], p[2] - to[2]) / 4); (B[h] ??= []).push(p); }; put(S0);
  for (let n = 0; n < 900000; n++) { const i = B.findIndex((b) => b?.length); if (i < 0) return false; const [x, y, z] = B[i].pop()!; if (Math.hypot(x - to[0], z - to[2]) < 2 && Math.abs(y - to[1]) < 1) return true;
    for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { let v: number | null = y; for (let k = 1; k <= 8 && v !== null; k++) v = floorAt(x + (dx * k) / 8, z + (dz * k) / 8, v); if (v === null) continue; const k = key(x + dx, v, z + dz); if (seen.has(k)) continue; seen.add(k); put([x + dx, v, z + dz]); } }
  return false; }

describe('Diyarbakır Surları', () => {
  it('başlangıçtan bütün duraklara yürünür: sur üstü, Keçi Burcu terası, Yedi Kardeş\'in içi, Hevsel ve köprü dahil', () => {
    for (const s of SPOTS) { expect(floorAt(s.at[0], s.at[1], s.y), s.id).not.toBeNull(); expect(['hevsel', 'kopru'].includes(s.id) ? far([s.at[0], s.y, s.at[1]]) : near(s.at[0], s.y, s.at[1]), s.id).toBe(true); }
  });
  it('büyük burçların terasına çıkılır; salon ile teras aynı noktada ayrı katlardır', () => {
    for (const b of BIGS) { const [x, z] = toWorld(b, b.slot, b.fp - 1.5); expect(near(x, b.walk, z, 2), b.id).toBe(true); let p: V3 = [x, b.walk, z]; for (let i = 0; i < 60; i++) p = move(p, b.nx * 0.25, b.nz * 0.25); expect(p[1], b.id).toBeCloseTo(b.top, 3); }
    const [x, z] = toWorld(YK, 0, 0); expect(floorAt(x, z, HALL.y)).toBeCloseTo(HALL.y); expect(floorAt(x + 0, z, YK.top)).toBeCloseTo(YK.top, 5);
    expect(near(523, KECI.top, 604)).toBe(true);
  });
  it('sur ve burçlar yerden geçilmez; Mardin Kapı geçidi açıktır', () => {
    const w = wallOf('bati'), g = section(w, MARDIN_S), mx = (g.ox + g.ix) / 2, mz = (g.oz + g.iz) / 2; expect(floorAt(mx, mz, terrain(mx, mz))).not.toBeNull();
    for (const W of WALLS) for (let s = 40; s < W.len - 5; s += 23) { const q = section(W, s), x = (q.ox + q.ix) / 2, z = (q.oz + q.iz) / 2; if (z < 300 || Math.abs(s - MARDIN_S) < 6 && W === w) continue; expect(floorAt(x, z, terrain(x, z)), `${W.id} ${s}`).toBeNull(); }
    for (const t of TOWERS) if (t.z > 300) { const x = t.x + (t.nx * t.d) / 2, z = t.z + (t.nz * t.d) / 2; expect(floorAt(x, z, terrain(x, z)), t.id).toBeNull(); }
  });
  it('yürüyüşte ani yükselme yok; alan dışına ve suya girilmez', () => {
    let p = S0, a = 0.3; for (let i = 0; i < 40000; i++) { if (i % 60 === 0) a += Math.sin(i * 12.9898) * 2; const q = move(p, Math.cos(a) * 0.3, Math.sin(a) * 0.3); expect(Math.abs(q[1] - p[1])).toBeLessThan(1.15); p = q; }
    expect(p[0]).toBeGreaterThan(BOUNDS.x0); expect(floorAt(-190, 2600, BRIDGE.water, 5, 5)).toBeNull();
  });
  it('kent gezilemez: içeride yalnız sur dibi yürünür, sınırı zincir gösterir', () => {
    let n = 0; for (let x = -320; x < 1240; x += 7) for (let z = 255; z < 740; z += 7) if (inCity(x, z)) { n++; expect(floorAt(x, z, terrain(x, z)), `${x},${z}`).toBeNull(); } expect(n).toBeGreaterThan(5000);
    let p: V3 = [390, terrain(390, 520), 520]; expect(floorAt(p[0], p[2], p[1])).not.toBeNull(); for (let i = 0; i < 600; i++) p = move(p, 0, -0.3); expect(inCity(p[0], p[2])).toBe(false);
    for (const c of CHAINS) for (const [x, z] of c) expect(inSur(x, z) || z > 250).toBe(true); expect(CHAINS.flat().length).toBeGreaterThan(80);
  });
  it('gerçek ölçüler korunur: köprü 178 m, Yedi Kardeş ≈28 m çap, iki burç arası yaklaşık 420 m', () => {
    expect(Math.abs(BRIDGE.a[0] - BRIDGE.b[0])).toBe(178); expect(YK.r * 2).toBeGreaterThan(27); expect(YK.r * 2).toBeLessThan(29);
    const d = Math.hypot(BIGS[0].x - BIGS[1].x, BIGS[0].z - BIGS[1].z); expect(d).toBeGreaterThan(400); expect(d).toBeLessThan(440);
  });
  it('duraklar kaynaklı ve ayrık', () => {
    for (const s of SPOTS) expect(s.source.url).toMatch(/^https:\/\//);
    for (const a of SPOTS) for (const b of SPOTS) if (a !== b) expect(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]), `${a.id}-${b.id}`).toBeGreaterThan(8);
  });
  it('her kitabe yürünebilir bir yerden dürbünle görülür; arkadan okunmaz', () => {
    const look = (t: (typeof TARGETS)[number], d: number) => { const x = t.at[0] + t.n[0] * d, z = t.at[2] + t.n[1] * d, y = terrain(x, z), eye: V3 = [x, y + EYE, z], v = [t.at[0] - x, t.at[1] - eye[1], t.at[2] - z], l = Math.hypot(...v); return { x, y, z, id: aimedTarget(eye, [v[0] / l, v[1] / l, v[2] / l])?.id ?? null }; };
    for (const t of TARGETS) { let ok = false; for (let d = 9; d <= t.max - 2 && !ok; d += 2) { const q = look(t, d); ok = near(q.x, q.y, q.z) && q.id === t.id; } expect(ok, t.id).toBe(true); }
    expect(look(TARGETS[0], -20).id).toBe(null); expect(LENS.aim).toBeLessThan(0.1);
  });
});
