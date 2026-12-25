/**
 * Balıklıgöl — gerçek plan üstünde 1:1 oyun alanı (saf veri; three.js'siz, test edilir).
 *
 * plan.json: OpenStreetMap göl, yapı ve yol izleri (ODbL) + SRTM arazi (scripts/balikligol/plan.py).
 * Başlangıç 37.1478 K, 38.7842 D; +x doğu, +z güney, metre; y = 0 göl kıyısındaki döşeme.
 *
 * Yürünen yer: gölün çevresi, Rızvaniye'nin avlusu ve batı bahçesi, park ve Aynzeliha. Kale, Mevlid-i Halil Camii ve kent
 * yalnızca uzaktan görünür (Far.tsx).
 */
import plan from './plan.json';

export type V2 = [number, number];
export type V3 = [number, number, number];
const { floor, min, max, hypot, abs } = Math;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (t: number) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };

export const LAKE = plan.lake as V2[], ZELIHA = plan.zeliha as V2[], CASTLE = plan.castle as V2[];
export const PATHS = plan.paths as V2[][], FAR_BUILDINGS = plan.buildings as V2[][], ROADS = plan.roads as { w: number; p: V2[] }[];
/** Su yüzü, avlu döşemesi */
export const WATER_Y = -0.5, COURT = 1.1, EYE = 1.62;

/* ===================== arazi (yalnız uzak görünüm; oyun alanı düz) ===================== */
const G = plan.grid as { x0: number; z0: number; s: number; nx: number; nz: number; h: string };
export const GRID = { x0: G.x0, z0: G.z0, s: G.s, nx: G.nx, nz: G.nz };
export const CORE = { x0: -80, x1: 140, z0: -40, z1: 140 };
export const HEIGHTS = (() => {
  const b = atob(G.h), o = new Float32Array(G.nx * G.nz);
  for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const k = j * G.nx + i, x = G.x0 + i * G.s, z = G.z0 + j * G.s, h = (b.charCodeAt(k * 2) + b.charCodeAt(k * 2 + 1) * 256) / 10 - 50;
    const d = hypot(max(CORE.x0 - x, 0, x - CORE.x1), max(CORE.z0 - z, 0, z - CORE.z1)); o[k] = h * smooth(d / 55); }
  return o;
})();
export function terrain(x: number, z: number): number {
  const u = clamp((x - G.x0) / G.s, 0, G.nx - 1.001), v = clamp((z - G.z0) / G.s, 0, G.nz - 1.001), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * G.nx + i;
  const h00 = HEIGHTS[k], h10 = HEIGHTS[k + 1], h01 = HEIGHTS[k + G.nx], h11 = HEIGHTS[k + G.nx + 1];
  return a + b <= 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}

/* ===================== göl kıyısı ekseni ===================== */
/** Gölün kuzey kıyısı: s kıyı boyunca doğuya, t suya (güneye) doğru */
export const SHORE = { o: [-35.6, -5.8] as V2, u: [0.98781, 0.15563] as V2, n: [-0.15563, 0.98781] as V2 };
export const at = (s: number, t: number): V2 => [SHORE.o[0] + SHORE.u[0] * s + SHORE.n[0] * t, SHORE.o[1] + SHORE.u[1] * s + SHORE.n[1] * t];
export const toShore = (x: number, z: number): V2 => { const a = x - SHORE.o[0], b = z - SHORE.o[1]; return [a * SHORE.u[0] + b * SHORE.u[1], a * SHORE.n[0] + b * SHORE.n[1]]; };
/** Cephe çizgisi (kıyının 1,1 m gerisi: önde eğik taş basamak) */
export const FT = -1.1;
/** Kuzey kıyısı boyunca yapılar (s aralıkları): uzun revak, medrese odası, 5 kemer, cami, 5 kemer, 7 pencereli oda */
export const ROW = { west: [-8.6, 69], room: [69, 80], arcW: [80, 94.6], mosque: [94.6, 110.3], arcE: [110.3, 125.4], roomE: [125.4, 139.9] } as Record<string, V2>;
export const MINARET = { s: 108.7, t: -8.9 };

/** Halilürrahman Camii ekseni: göle bakan cephe boyunca a, derinliğe b */
export const HALIL = { o: [-37, 10.6] as V2, u: [0.99605, 0.0888] as V2, n: [-0.0888, 0.99605] as V2, w: 16.9, d: 18.6 };
export const hal = (a: number, b: number): V2 => [HALIL.o[0] + HALIL.u[0] * a + HALIL.n[0] * b, HALIL.o[1] + HALIL.u[1] * a + HALIL.n[1] * b];
/** Batı medresesi (L plan): kuzey-güney kolu ve güney kolu */
export const WEST = { a: [-53.4, -6.4] as V2, b: [-58.3, 11] as V2, c: [-44.2, 14.9] as V2, w: 6 };
/** Avlu kanatları (eksenler planla aynı) */
export const COURTYARD = { north: { x0: 37, x1: 103, z0: -29.4, z1: -25, porch: -21.6 }, east: { x0: 98.6, x1: 103, z0: -25, z1: 4.3, porch: 95.4 }, west: { x0: 37, x1: 41.2, z0: -25, z1: -6, porch: 44.4 }, dershane: { x: 71.6, w: 7.2, z: -20.9 }, pool: { x: 71.6, z: -12.2, hw: 2.2, hd: 3.4 }, gate: { z: 6.05, hw: 0.95 } };
export const GARDEN_STEPS = { x0: -47.6, x1: -44, z0: -18.8, z1: -14.6 };
/** Göl kıyısındaki dört ayaklı küçük kubbeli yapı */
export const KIOSK = { x: -46, z: -10.4, h: 1.35 };

/* ===================== çarpışma ===================== */
export interface Box { x: number; z: number; hu: number; hv: number; ux: number; uz: number }
const B = (x0: number, x1: number, z0: number, z1: number): Box => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hu: (x1 - x0) / 2, hv: (z1 - z0) / 2, ux: 1, uz: 0 });
const SB = (s0: number, s1: number, t0: number, t1: number): Box => { const [x, z] = at((s0 + s1) / 2, (t0 + t1) / 2); return { x, z, hu: (s1 - s0) / 2, hv: (t1 - t0) / 2, ux: SHORE.u[0], uz: SHORE.u[1] }; };
const HB = (a0: number, a1: number, b0: number, b1: number): Box => { const [x, z] = hal((a0 + a1) / 2, (b0 + b1) / 2); return { x, z, hu: (a1 - a0) / 2, hv: (b1 - b0) / 2, ux: HALIL.u[0], uz: HALIL.u[1] }; };
const seg = (a: V2, b: V2, w: number, off = 0): Box => { const l = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; return { x: (a[0] + b[0]) / 2 - uz * off, z: (a[1] + b[1]) / 2 + ux * off, hu: l / 2, hv: w / 2, ux, uz }; };
/** Caminin içi: duvar kalınlığı 0,9 m; kapı kuzeyde, ortada */
export const HALL = { s0: 95.5, s1: 109.4, t0: -7.4, t1: -2.1, doorS: 102.45, doorHw: 0.75, wall: 0.9, porch: -12.1 };
const C = COURTYARD, H = HALL;
/** Kıyı revaklarının sütun aralıkları: [başlangıç, bitiş, kemer sayısı] */
export const ARCADES: { s0: number; s1: number; n: number; pier: number }[] = [
  { s0: ROW.west[0], s1: ROW.west[1], n: 27, pier: 9 }, { s0: ROW.arcW[0], s1: ROW.arcW[1], n: 5, pier: 0 }, { s0: ROW.arcE[0], s1: ROW.arcE[1], n: 5, pier: 0 },
];
/** Gölün doğu ucundaki revak (iki yanı açık) */
export const EAST_ARC: [V2, V2, number] = [[98.2, 14.9], [94.4, 31.2], 6];
export const STAND: V2 = [30, 26.4];
export const PAVILION = { x: -13.2, z: 17.4, hu: 4.4, hv: 1.9, ux: 0.957, uz: 0.29 };
export const PERGOLA = { x0: 27, x1: 52, z0: 134.4, z1: 141 };
export const BOXES: Box[] = [
  // kuzey kıyı dizisi
  SB(ROW.west[0] - 1, ROW.west[1], FT - 0.5, FT + 0.1), SB(ROW.room[0], ROW.room[1], -5.9, FT), SB(ROW.arcW[0], ROW.arcW[1], FT - 0.5, FT + 0.1), SB(ROW.arcE[0], ROW.arcE[1], FT - 0.5, FT + 0.1), SB(ROW.roomE[0], ROW.roomE[1], -6.1, FT - 0.2),
  // cami: duvarlar (içeri girilir), son cemaat yerinin yan duvarı ve minare kaidesi
  SB(ROW.mosque[0], ROW.mosque[1], H.t1, FT), SB(ROW.mosque[0], H.s0, H.t0 - H.wall, H.t1), SB(H.s1, ROW.mosque[1], H.t0 - H.wall, H.t1), SB(ROW.mosque[0], H.doorS - H.doorHw, H.t0 - H.wall, H.t0), SB(H.doorS + H.doorHw, ROW.mosque[1], H.t0 - H.wall, H.t0),
  SB(ROW.mosque[0], ROW.mosque[0] + 0.7, H.porch, H.t0), SB(MINARET.s - 1.65, MINARET.s + 1.65, MINARET.t - 1.65, MINARET.t + 1.65),
  // avlu kanatları
  B(C.north.x0, C.north.x1, C.north.z0, C.north.z1), B(C.east.x0, C.east.x1, C.east.z0, C.east.z1), B(C.west.x0, C.west.x1, C.west.z0, C.west.z1), B(C.dershane.x - C.dershane.w / 2, C.dershane.x + C.dershane.w / 2, C.north.z1, C.dershane.z), B(C.pool.x - C.pool.hw, C.pool.x + C.pool.hw, C.pool.z - C.pool.hd, C.pool.z + C.pool.hd),
  B(102.2, 103.2, C.east.z1, C.gate.z - C.gate.hw), B(102.2, 103.2, C.gate.z + C.gate.hw, 9.4), B(-31.5, 37, -29.4, -28.4), B(KIOSK.x - KIOSK.h, KIOSK.x + KIOSK.h, KIOSK.z - KIOSK.h, KIOSK.z + KIOSK.h), B(-53.6, -31.5, -29.4, -19.6),
  // batı: medrese ve Halilürrahman Camii
  seg(WEST.a, WEST.b, WEST.w, 3), seg([-59.6, 10.7], WEST.c, 7.6, 3.8), HB(0, HALIL.w, 0, HALIL.d), HB(-7, 0.2, 2.9, 11.6), HB(-4.4, 0.2, 11.4, 15.4), HB(-8.4, -6.8, 8, 11.6),
  // güney kıyısı
  { ...PAVILION }, B(-19.7, -8.5, 24.7, 29.7), seg(EAST_ARC[0], EAST_ARC[1], 0.7), { x: STAND[0], z: STAND[1], hu: 1.1, hv: 0.55, ux: 0.99, uz: 0.13 }, B(28.7, 50, 143, 156),
];
export const CIRCLES: [number, number, number][] = [];
/** Avlu revaklarının sütunları (model de bunu kullanır) */
export const PORCH_COLS: V2[] = (() => { const o: V2[] = [], D = C.dershane; const row = (a: number, b: number, n: number, f: (v: number) => V2, skip0 = false) => { for (let i = skip0 ? 1 : 0; i <= n; i++) o.push(f(a + ((b - a) * i) / n)); };
  row(C.west.porch, D.x - D.w / 2, 7, (x) => [x, C.north.porch]); row(D.x + D.w / 2, C.east.porch, 6, (x) => [x, C.north.porch]); row(C.north.porch, C.east.z1, 8, (z) => [C.east.porch, z], true); row(C.north.porch, C.west.z1, 5, (z) => [C.west.porch, z], true); return o; })();
PORCH_COLS.forEach(([x, z]) => CIRCLES.push([x, z, 0.2]));
/** Son cemaat yerinin sütunları */
export const MOSQUE_COLS: V2[] = [96.7, 100.5, 104.4].map((s) => at(s, H.porch + 0.3));
MOSQUE_COLS.forEach(([x, z]) => CIRCLES.push([x, z, 0.22]));

export const inPoly = (p: V2[], x: number, z: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
export const segDist = (a: V2, b: V2, x: number, z: number) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1e-9), 0, 1); return hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const edgeDist = (p: V2[], x: number, z: number) => { let m = Infinity; for (let i = 0, j = p.length - 1; i < p.length; j = i++) m = min(m, segDist(p[j], p[i], x, z)); return m; };
export const pathDist = (x: number, z: number) => { let m = Infinity; for (const p of PATHS) for (let i = 1; i < p.length; i++) m = min(m, segDist(p[i - 1], p[i], x, z)); return m; };
export const boxDist = (b: Box, x: number, z: number) => { const dx = x - b.x, dz = z - b.z, u = abs(dx * b.ux + dz * b.uz) - b.hu, v = abs(-dx * b.uz + dz * b.ux) - b.hv; return u > 0 || v > 0 ? hypot(max(u, 0), max(v, 0)) : max(u, v); };

/** Gezilen alanın sınırı: çit ve alçak duvarla çizilir */
export const LIMIT: V2[] = [[-60, -7], [-54.5, -19], [-31, -20], [-31, -28.8], [103, -28.8], [128, -28.8], [128, 60], [124, 104], [118, 134], [88, 139.5], [72, 142.4], [26, 142.4], [14, 137], [-14, 130], [-28, 113], [-52, 104], [-72, 92], [-75, 60], [-74, 30], [-67, 19], [-64, 10]];
/** Avlu döşemesi: kuzey duvarından kıyı cephesine */
export const COURT_POLY: V2[] = [[-31.4, -28.6], [103, -28.6], [103, 9.5], at(139.9, FT), at(-9.6, FT), [GARDEN_STEPS.x1, -12], [GARDEN_STEPS.x1, -19.7], [-31.4, -19.7]];

/** (x,z)'deki döşeme yüksekliği; su ve alan dışı null */
export function floorAt(x: number, z: number): number | null {
  if (!inPoly(LIMIT, x, z)) return null;
  const g = GARDEN_STEPS; if (x > g.x0 && x <= g.x1 && z > g.z0 && z < g.z1) return COURT * smoothStep((x - g.x0) / (g.x1 - g.x0));
  if (z > C.gate.z - 1.6 && z < C.gate.z + 1.7 && x > 98.6 && x < 104.2) return COURT * smoothStep((104.2 - x) / 2.6);
  if (inPoly(COURT_POLY, x, z)) return COURT;
  const [s, t] = toShore(x, z); if (s > -12.6 && s < 134.6 && t > FT - 0.6 && t < 3) return null;   // kıyı basamağı
  if (inPoly(LAKE, x, z) || inPoly(ZELIHA, x, z)) return null;
  return 0;
}
/** Basamaklı iniş: 7 basamak */
function smoothStep(t: number) { return clamp(Math.ceil(clamp(t, 0, 1) * 7) / 7, 0, 1); }
export const R = 0.34;
export function blocked(x: number, z: number, r = R): boolean {
  if (floorAt(x, z) === null) return true;
  for (const b of BOXES) if (boxDist(b, x, z) < r) return true;
  for (const [a, b, q] of CIRCLES) if (hypot(x - a, z - b) < q + r) return true;
  for (const [k, l] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (floorAt(x + k, z + l) === null) return true;
  return false;
}
export function move(x: number, z: number, dx: number, dz: number): V2 {
  const n = max(1, Math.ceil(hypot(dx, dz) / 0.15)), h = (a: number, b: number) => floorAt(a, b) ?? 99;
  for (let i = 0; i < n; i++) { const y = h(x, z), ok = (a: number, b: number) => !blocked(a, b) && abs(h(a, b) - y) < 0.62, ax = dx / n, az = dz / n; if (ok(x + ax, z + az)) { x += ax; z += az; } else if (ok(x + ax, z)) x += ax; else if (ok(x, z + az)) z += az; else break; }
  return [x, z];
}

/* ===================== ağaçlar ===================== */
export interface Tree { x: number; z: number; s: number; k: 0 | 1 | 2; rot: number; far?: boolean }   // 0 çınar/dut, 1 servi, 2 çam
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
/** Ağaçsız bırakılan görüş alanları: [x, z, yarıçap] */
const OPEN: [number, number, number][] = [[62, 33, 13], [36, 28, 8], [-30, 34, 0], [113, 10, 13], [112, 34, 12], [-8, 38, 6], [51, 117, 27], [40, 138, 16], [71, -8, 9], [84, 4, 5], [66, -4, 6], [-37, -8, 4]];
export const TREES: Tree[] = (() => {
  const r = rnd(77), o: Tree[] = [], put = (x: number, z: number, s: number, k: 0 | 1 | 2) => { o.push({ x, z, s, k, rot: r() * 6.28 }); CIRCLES.push([x, z, k === 0 ? 0.36 * s : 0.28]); };
  const free = (x: number, z: number, gap: number) => !(z > 118 && x > 72.5 - 0.54 * (z - 118) && x < 90.5 - 0.38 * (z - 118)) && !o.some((t) => hypot(t.x - x, t.z - z) < gap) && !OPEN.some(([a, b, q]) => hypot(x - a, z - b) < q) && !BOXES.some((b) => boxDist(b, x, z) < 2.4) && !blocked(x, z, 1) && pathDist(x, z) > 2.4 && edgeDist(LAKE, x, z) > 6.5 && edgeDist(ZELIHA, x, z) > 4;
  // park: sık, büyük ağaçlar
  for (let i = 0; i < 2600 && o.length < 150; i++) { const x = -73 + r() * 198, z = 16 + r() * 124; if (x > 100 && z < 60) continue; const k = r() < 0.7 ? 0 : r() < 0.5 ? 1 : 2; if (free(x, z, k ? 5 : 8)) put(x, z, 0.8 + r() * 0.45, k as 0 | 1 | 2); }
  // batı bahçesi ve avlu
  for (let i = 0; i < 500; i++) { const x = -28 + r() * 62, z = -26 + r() * 26; if (toShore(x, z)[1] > -5.2 || floorAt(x, z) !== COURT) continue; const k = r() < 0.75 ? 0 : 2; if (!o.some((t) => hypot(t.x - x, t.z - z) < 7.5) && !blocked(x, z, 1.2)) put(x, z, 0.72 + r() * 0.35, k as 0 | 2); }
  for (const [x, z, s, k] of [[58, -13, 0.5, 0], [86, -13.5, 0.55, 0], [53, -5, 0.5, 0], [90, -4, 0.62, 1], [80, -4.5, 0.42, 0], [62, -17, 0.42, 0]] as [number, number, number, 0 | 1][]) put(x, z, s, k);
  // güney kıyısında birkaç gölge ağacı
  for (const [x, z] of [[4, 25.5], [22, 29.2], [48, 31.4], [78, 34.6]] as V2[]) put(x, z, 0.9, 0);
  return o;
})();

/* ===================== duraklar ===================== */
export interface Spot { id: string; name: string; kicker: string; text: string; source: { title: string; url: string }; at: V2; mark: V3; r?: number }
const ATLAS = 'https://www.urfakulturatlasi.com.tr/envanter/detay/';
const M = (s: number, t: number, y: number): V3 => { const [x, z] = at(s, t); return [x, y, z]; };
export const SPOTS: Spot[] = [
  { id: 'gol', name: 'Balıklıgöl', kicker: 'Halilürrahman Gölü', at: [36, 24.6], mark: [38, 1.2, 21.9],
    text: 'Yaklaşık 150 metre uzunluğunda, 30 metre genişliğinde bir göl. Halk arasında, Hz. İbrahim ateşe atıldığında ateşin suya, odunların balığa dönüştüğüne inanılır. Bu yüzden göl ve balıklar kutsal sayılır, balıklar yenmez.',
    source: { title: 'Vikipedi: Balıklıgöl', url: 'https://tr.wikipedia.org/wiki/Bal%C4%B1kl%C4%B1g%C3%B6l' } },
  { id: 'rizvaniye', name: 'Rızvaniye Camii', kicker: '1736 · Osmanlı', at: [62, 27.8], mark: M(102.45, 0.6, 1.4), r: 21,
    text: 'Rakka Valisi Rıdvan Ahmet Paşa 1736’da yaptırdı. Göle bakan cephenin üstünde doğu-batı yönünde sıralanmış üç kubbe var. Karşı kıyıdan bakınca bütün cephe suya yansır.',
    source: { title: 'Şanlıurfa Kültür Atlası: Rızvaniye Camii ve Medresesi', url: ATLAS + 'rizvaniye-camii-ve-medresesi' } },
  { id: 'kapi', name: 'Avlu kapısı', kicker: 'Rızvaniye Medresesi', at: [107.4, 6.1], mark: [103.7, 2.5, 6.05],
    text: 'Medrese avlusuna doğudaki bu kapıdan girilir. Kapının çevresi koyu ve açık taşın dönüşümlü dizildiği iki renkli örgüyle, üstü ışın gibi açılan taşlarla süslü.',
    source: { title: 'Şanlıurfa Kültür Atlası: Rızvaniye Camii ve Medresesi', url: ATLAS + 'rizvaniye-camii-ve-medresesi' } },
  { id: 'medrese', name: 'Medrese avlusu', kicker: 'U planlı medrese', at: [71.6, -7.3], mark: [71.6, 2.9, -12.2], r: 4.4,
    text: 'Avluyu kuzey, doğu ve batıdan önü revaklı öğrenci odaları çevirir. Kuzeyin ortasındaki kubbeli bölüm, kitabesinden anlaşıldığına göre dershane-mescitti. Ortada taş kenarlı bir havuz var.',
    source: { title: 'Şanlıurfa Kültür Atlası: Rızvaniye Camii ve Medresesi', url: ATLAS + 'rizvaniye-camii-ve-medresesi' } },
  { id: 'mihrap', name: 'İki renkli mihrap', kicker: 'Rızvaniye Camii, içerisi', at: at(102.45, -6.2), mark: M(102.45, -3.4, 2.9), r: 3.4,
    text: 'Mihrabın iki yanında ince sütunlar, tepesinde mukarnas var; koyu ve açık taş dönüşümlü kullanılmış. Batısında mermer müezzin mahfili duvara bitişik durur. Kuzeydeki ahşap kapı özgündür.',
    source: { title: 'Şanlıurfa Kültür Atlası: Rızvaniye Camii ve Medresesi', url: ATLAS + 'rizvaniye-camii-ve-medresesi' } },
  { id: 'halil', name: 'Halilürrahman Camii', kicker: 'Eyyubi · 1211', at: [-29, 8.9], mark: [-30.2, 2.3, 10.9],
    text: 'Döşeme Camii de denir. Üzerindeki bilgilere göre 504’te kilise olarak yapıldı, 7. yüzyılda camiye çevrildi. 1211’de Eyyubi meliki Eşref Muzafferüddin Musa yeniden yaptırdı.',
    source: { title: 'Şanlıurfa Kültür Atlası: Halil-ür Rahman Camii', url: ATLAS + 'halil-ur-rahman-camii' } },
  { id: 'minare', name: 'Kare minare', kicker: 'Halilürrahman Camii', at: [-46.5, 29], mark: [-41.8, 2, 25.6], r: 5,
    text: 'Minare yuvarlak değil, kare gövdeli. Silmelerle üç bölüme ayrılır. En üstte her yöne ikişer at nalı kemer açılır; kemerleri ayıran küçük sütunların başlıkları Korint üslubundadır.',
    source: { title: 'Şanlıurfa Kültür Atlası: Halil-ür Rahman Camii', url: ATLAS + 'halil-ur-rahman-camii' } },
  { id: 'adam', name: 'Urfa Adamı', kicker: 'Yaklaşık 11 bin yıllık', at: [113, 26.9], mark: [113, 2.75, 22.6],
    text: 'Balıklıgöl çevresindeki inşaat sırasında 1993’te bulunan heykel, bilinen en eski insan boyu heykellerden sayılır; MÖ 9000 dolayına tarihlenir. Aslı Şanlıurfa Müzesi’nde. Buradaki, heykelin gerçek 3B taramasıdır; meydana yerleştirilmesi temsilîdir.',
    source: { title: 'Wikipedia: Urfa Man', url: 'https://en.wikipedia.org/wiki/Urfa_Man' } },
  { id: 'aynzeliha', name: 'Aynzeliha Gölü', kicker: 'İkinci göl', at: [25.6, 116.5], mark: [28.6, 1.7, 116.5],
    text: 'Balıklıgöl’ün güneyindeki küçük göl. Efsaneye göre Nemrut’un kızı Zeliha, Hz. İbrahim’e inandığı için kendini onun ardından ateşe atar; düştüğü yerde bu göl oluşur. Kıyısında çay bahçeleri var.',
    source: { title: 'Vikipedi: Balıklıgöl', url: 'https://tr.wikipedia.org/wiki/Bal%C4%B1kl%C4%B1g%C3%B6l' } },
  { id: 'kale', name: 'Kaledeki iki sütun', kicker: 'Urfa Kalesi · uzaktan bakış', at: [81.5, 118], mark: [79.6, 1.8, 121.4],
    text: 'Güneydeki tepede kalenin duvarları ve 17,25 metrelik iki sütun görünür. Sütunları Osroene kralları yaptırdı; birinde yazıt var. Halk arasında “Mancınık” denir: efsaneye göre Hz. İbrahim ateşe buradan atılmıştır.',
    source: { title: 'EBA İl İl Türkiye Ansiklopedisi: Şanlıurfa', url: 'https://f.eba.gov.tr/flippingbook/04-ansiklopediler/04-ansiklopediler-ansiklopediler-il-il-tu-rkiye2/files/assets/basic-html/page162.html' } },
];
export const COLUMNS: V2[] = [[6, 262], [21, 264]];
export const START = { at: [58, 29.6] as V2, yaw: 0.05 };
export const nearestSpot = (x: number, z: number): Spot | null => { let b: Spot | null = null, bd = Infinity; for (const s of SPOTS) { const d = hypot(x - s.at[0], z - s.at[1]); if (d < 2.6 && d < bd) { bd = d; b = s; } } return b; };
/** Yem atılabilen kıyı: göl kenarına 3,2 m'den yakın */
export const feedPoint = (x: number, z: number, yaw: number): V2 | null => { const near = edgeDist(LAKE, x, z) < 3.4 ? LAKE : edgeDist(ZELIHA, x, z) < 3.2 ? ZELIHA : null; if (!near) return null;
  for (const d of [4.2, 5.5, 3, 7]) { const p: V2 = [x - Math.sin(yaw) * d, z - Math.cos(yaw) * d]; if (inPoly(near, p[0], p[1]) && edgeDist(near, p[0], p[1]) > 0.9) return p; } return null; };
