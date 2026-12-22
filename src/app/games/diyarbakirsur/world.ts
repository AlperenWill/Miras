/**
 * Diyarbakır — gerçek plan üstünde oyun alanı (saf veri; three.js'siz, test edilir).
 *
 * plan.json: OpenStreetMap sur/sokak/yapı izleri (ODbL) + SRTM arazi (scripts/diyarbakir/plan.py). Ölçek 1:1, birim metre.
 * Başlangıç noktası 37.9110 K, 40.2310 D; +x doğu, +z güney, y = deniz seviyesi − 650 m.
 *
 * Çok katlı zemin: arazi, sur yolu, burç dösemeleri, merdivenler, burç içi salon ve köprü ayrı "döşeme"lerdir. `floorAt(x,z,y)` oyuncunun
 * bulunduğu yükseklikten çıkabileceği en yüksek döşemeyi verir; aynı noktada hem burcun içi hem üstü yürünebilir.
 */
import plan from './plan.json';
import park from './park.json';

export type V2 = [number, number];
export type V3 = [number, number, number];
const { floor, min, max, hypot, abs } = Math;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };

/* ===================== arazi ===================== */
const G = plan.grid as { x0: number; z0: number; s: number; nx: number; nz: number; min: number; h: string };
export const GRID = { x0: G.x0, z0: G.z0, s: G.s, nx: G.nx, nz: G.nz };
export const RIVER_PTS = plan.river as V2[];
export const RIVER_W = 92;
const riverS = (() => { const o = [0]; for (let i = 1; i < RIVER_PTS.length; i++) o.push(o[i - 1] + hypot(RIVER_PTS[i][0] - RIVER_PTS[i - 1][0], RIVER_PTS[i][1] - RIVER_PTS[i - 1][1])); return o; })();
/** Dicle su yüzü: kuzeydoğuda −70 m, köprüde −75 m (SRTM'den okunan eğim) */
export const riverYs = (() => { const k = RIVER_PTS.findIndex((p) => p[1] > 2600), L = riverS[k < 0 ? riverS.length - 1 : k]; return riverS.map((s) => -70 - 5.2 * min(1, s / L)); })();
export function riverAt(x: number, z: number): { d: number; y: number } {
  let d = Infinity, y = -70;
  for (let i = 1; i < RIVER_PTS.length; i++) { const [ax, az] = RIVER_PTS[i - 1], [bx, bz] = RIVER_PTS[i], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), q = hypot(x - ax - dx * t, z - az - dz * t); if (q < d) { d = q; y = lerp(riverYs[i - 1], riverYs[i], t); } }
  return { d, y };
}
export const HEIGHTS = (() => {
  const bin = atob(G.h), n = G.nx * G.nz, o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = (G.min + bin.charCodeAt(i * 2) + bin.charCodeAt(i * 2 + 1) * 256) / 10 - 650;
  for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const x = G.x0 + i * G.s, z = G.z0 + j * G.s; if (x < 1300 && z < 1900) continue;
    const { d, y } = riverAt(x, z), k = j * G.nx + i; if (d < RIVER_W / 2 + 8) o[k] = y - 2.6; else { o[k] = max(o[k], y + 1.2); if (d < RIVER_W / 2 + 60) o[k] = lerp(y + 1.2, o[k], smooth((d - RIVER_W / 2 - 8) / 52)); } }
  return o;
})();
/** Arazi yüksekliği: çizilen üçgenlerle aynı bölünme (ayak havada kalmaz) */
export function terrain(x: number, z: number): number {
  const u = clamp((x - G.x0) / G.s, 0, G.nx - 1.001), v = clamp((z - G.z0) / G.s, 0, G.nz - 1.001), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * G.nx + i;
  const h00 = HEIGHTS[k], h10 = HEIGHTS[k + 1], h01 = HEIGHTS[k + G.nx], h11 = HEIGHTS[k + G.nx + 1];
  return a + b <= 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
/** Yürünen alan: sur üstü, surların dışı, Hevsel, köprü ve içeride yalnız sur dibi (`ringDist`). Kent yalnız uzaktan görünür. */
export const BOUNDS = { x0: -640, x1: 1960, z0: 250, z1: 2780 };

/* ===================== ızgara (hızlı arama) ===================== */
class Hash<T> { private m = new Map<number, T[]>(); constructor(private c: number) {}
  private key(i: number, j: number) { return (i + 4096) * 8192 + (j + 4096); }
  add(x0: number, z0: number, x1: number, z1: number, v: T) { for (let i = floor(x0 / this.c); i <= floor(x1 / this.c); i++) for (let j = floor(z0 / this.c); j <= floor(z1 / this.c); j++) { const k = this.key(i, j), a = this.m.get(k); if (a) a.push(v); else this.m.set(k, [v]); } }
  at(x: number, z: number): T[] { return this.m.get(this.key(floor(x / this.c), floor(z / this.c))) ?? []; }
}
const box = (p: V2[]) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, z] of p) { a = min(a, x); b = min(b, z); c = max(c, x); d = max(d, z); } return [a, b, c, d] as const; };
function inPoly(p: V2[], x: number, z: number): boolean { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; }
export function edgeDist(p: V2[], x: number, z: number): number { let m = Infinity; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[j], dx = p[i][0] - ax, dz = p[i][1] - az, L = dx * dx + dz * dz || 1e-9, t = clamp(((x - ax) * dx + (z - az) * dz) / L, 0, 1); m = min(m, hypot(x - ax - dx * t, z - az - dz * t)); } return m; }

/* ===================== surlar ===================== */
export interface Tower { id: string; wall: string; x: number; z: number; nx: number; nz: number; hw: number; d: number; round: boolean; y: number; fw?: number }
export interface Opening { wall: string; s: number; w: number; h: number; arch: 'sivri' | 'yuvarlak' | 'düz'; name?: string; frame?: number }
export interface Station { ox: number; oz: number; ix: number; iz: number; s: number; y: number }
export interface Wall { id: string; st: Station[]; len: number }

/** Mardin Kapı duvarı: OSM'deki dış hat (iki yuvarlak burcun arkasından geçer); kalınlık yaklaşık 5,2 m */
const MK_A = [420.1, 527.8, 421.6, 522.8], MK_B = [374.9, 514.3, 376.4, 509.3];
const RAW: { id: string; st: number[][] }[] = (plan.walls as { id: string; st: number[][] }[]).map((w) => w.id !== 'bati' ? w : { id: w.id, st: [...Array.from({ length: 7 }, (_, i) => MK_A.map((v, k) => lerp(v, MK_B[k], i / 6))), ...w.st.slice(1)] });
/** Büyük burçlar: yerel eksen f (dışa), s (sur boyunca). a: arka düzlem, fp: yüksek gövdenin arka yüzü */
export interface Big { id: 'yedikardes' | 'ulubeden'; name: string; x: number; z: number; r: number; nx: number; nz: number; a: number; fp: number; walk: number; top: number; front: number; back: number; slot: number }
const mkBig = (id: Big['id'], name: string, c: number[], n: V2, a: number, fp: number, up: number, rise: number, slot: number): Big => { const L = hypot(...n), nx = n[0] / L, nz = n[1] / L, [x, z, r] = c, back = terrain(x - nx * (a + 1.2), z - nz * (a + 1.2)), front = terrain(x + nx * (r + 1.5), z + nz * (r + 1.5)); return { id, name, x, z, r, nx, nz, a, fp, back, front, walk: back + up, top: back + up + rise, slot }; };
const BG = plan.big as Record<string, number[]>;
export const YK = mkBig('yedikardes', 'Yedi Kardeş Burcu', BG.yedikardes, [-0.43, 0.907], 8, -4.2, 10.4, 6, 3.4);
export const UB = mkBig('ulubeden', 'Ulu Beden Burcu', BG.ulubeden, [-0.95, 0.31], 12.6, -9.3, 10.6, 6, 0);
export const BIGS = [YK, UB];
export const local = (b: { x: number; z: number; nx: number; nz: number }, x: number, z: number): V2 => { const dx = x - b.x, dz = z - b.z; return [-dx * b.nz + dz * b.nx, dx * b.nx + dz * b.nz]; };   // [s, f]
export const toWorld = (b: { x: number; z: number; nx: number; nz: number }, s: number, f: number): V2 => [b.x - s * b.nz + f * b.nx, b.z + s * b.nx + f * b.nz];

export const URFA: V2 = [-319.8, 15];
export const WALLS: Wall[] = RAW.map(({ id, st }) => {
  const c = st.map((s) => [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2]), S = [0]; for (let i = 1; i < c.length; i++) S.push(S[i - 1] + hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const t = c.map(([x, z], i) => max(terrain(x, z), terrain(st[i][2], st[i][3]))), K = 5;
  const y = t.map((_, i) => { let a = 0, n = 0; for (let k = -K; k <= K; k++) { const j = clamp(i + k, 0, t.length - 1), w = K + 1 - abs(k); a += t[j] * w; n += w; } let v = a / n + 10;
    const [x, z] = c[i]; if (id === 'bati') v += 3.4 * (1 - smooth((hypot(x - URFA[0], z - URFA[1]) - 20) / 45));   // Urfa Kapı'da duvar yükselir (orta açıklık 11,2 m)
    for (const b of BIGS) v = lerp(b.walk, v, smooth((hypot(x - b.x, z - b.z) - b.r - 6) / 34)); return v; });
  return { id, len: S[S.length - 1], st: st.map((q, i) => ({ ox: q[0], oz: q[1], ix: q[2], iz: q[3], s: S[i], y: y[i] })) };
});
export const wallOf = (id: string) => WALLS.find((w) => w.id === id)!;
/** Sur boyunca s metresindeki kesit */
export function section(w: Wall, s: number): Station { const st = w.st; let i = 1; while (i < st.length - 1 && st[i].s < s) i++; const a = st[i - 1], b = st[i], t = clamp((s - a.s) / (b.s - a.s), 0, 1); return { ox: lerp(a.ox, b.ox, t), oz: lerp(a.oz, b.oz, t), ix: lerp(a.ix, b.ix, t), iz: lerp(a.iz, b.iz, t), y: lerp(a.y, b.y, t), s }; }
/** Bir noktaya en yakın sur kesitinin s değeri */
export function wallS(w: Wall, x: number, z: number): number { let bd = Infinity, bs = 0; for (let i = 1; i < w.st.length; i++) { const a = w.st[i - 1], b = w.st[i], ax = (a.ox + a.ix) / 2, az = (a.oz + a.iz) / 2, dx = (b.ox + b.ix) / 2 - ax, dz = (b.oz + b.iz) / 2 - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), d = hypot(x - ax - dx * t, z - az - dz * t); if (d < bd) { bd = d; bs = lerp(a.s, b.s, t); } } return bs; }
/** Kesitin dışa bakan birim normali */
export function outward(w: Wall, s: number): V2 { const a = section(w, max(0, s - 1.5)), b = section(w, min(w.len, s + 1.5)), dx = b.ox - a.ox, dz = b.oz - a.oz, L = hypot(dx, dz) || 1, m = section(w, s); let n: V2 = [-dz / L, dx / L]; if (n[0] * (m.ox - m.ix) + n[1] * (m.oz - m.iz) < 0) n = [-n[0], -n[1]]; return n; }

/** Sur içini saran çokgen (yıkılan bölümler doğru çizgiyle kapatılır) */
export const SUR_POLY: V2[] = (() => { const c = (id: string) => wallOf(id).st.map((q): V2 => [(q.ox + q.ix) / 2, (q.oz + q.iz) / 2]), thin = (p: V2[]) => p.filter((_, i) => i % 3 === 0 || i === p.length - 1); return [...thin(c('bati')), [522, -588], ...thin(c('kuzey')), [1125, -520], ...thin(c('dogu')), ...thin(c('guneydogu')).reverse()]; })();
const surBox = box(SUR_POLY);
export const inSur = (x: number, z: number) => x > surBox[0] && x < surBox[2] && z > surBox[1] && z < surBox[3] && inPoly(SUR_POLY, x, z);
export { inPoly };
const bati = wallOf('bati'), dogu = wallOf('dogu'), ickale = wallOf('ickale'), kuzey = wallOf('kuzey');
export const MARDIN_S = wallS(bati, 400.9, 519.6);
export const OPENINGS: Opening[] = [
  { wall: 'bati', s: MARDIN_S, w: 3.6, h: 5.2, arch: 'düz', name: 'Mardin Kapı' },
  { wall: 'bati', s: wallS(bati, ...URFA), w: 5.63, h: 11.2, arch: 'yuvarlak', name: 'Urfa Kapı', frame: 1 },
  { wall: 'bati', s: wallS(bati, -319.4, 2.6), w: 3.4, h: 4.3, arch: 'düz' }, { wall: 'bati', s: wallS(bati, -320.5, 27.4), w: 2.8, h: 4.2, arch: 'düz', frame: 1 },
  { wall: 'bati', s: wallS(bati, -175, -321), w: 5, h: 6, arch: 'yuvarlak', name: 'Çift Kapı', frame: 1 }, { wall: 'bati', s: wallS(bati, -167, -330), w: 5, h: 6, arch: 'yuvarlak', frame: 1 },
  { wall: 'bati', s: wallS(bati, 89, -449), w: 3.6, h: 5, arch: 'yuvarlak', name: 'Tek Kapı', frame: 1 },
  { wall: 'kuzey', s: wallS(kuzey, 774, -629), w: 3, h: 4, arch: 'yuvarlak' }, { wall: 'kuzey', s: wallS(kuzey, 863, -628), w: 3, h: 4, arch: 'yuvarlak' },
  { wall: 'ickale', s: wallS(ickale, 967, -303), w: 4.2, h: 5.6, arch: 'sivri', name: 'Saray Kapı', frame: 1 }, { wall: 'ickale', s: wallS(ickale, 807, -442), w: 5, h: 5.8, arch: 'yuvarlak' },
  { wall: 'dogu', s: wallS(dogu, 1231, 80), w: 4, h: 4.4, arch: 'yuvarlak', name: 'Yeni Kapı', frame: 1 },
];
/** Mardin Kapı yerel ekseni: f dışa, s sur boyunca (batıya artı). Dikdörtgen kapı, ardında tonozlu geçit ve kente bakan kapı yapısı (derinlik ve tonoz yüksekliği fotoğraftan, yaklaşık) */
const START_PT: V2 = [390, 565];
export const MK = (() => { const q = section(bati, MARDIN_S), n = outward(bati, MARDIN_S); return { x: q.ox, z: q.oz, nx: n[0], nz: n[1], y: q.y, gy: terrain(q.ox, q.oz), w: 3.6, h: 5.2, iw: 5, sp: 4.1, len: 11, hw: 4.3, door: 1.2 }; })();
export const TOWERS: Tower[] = [
  ...(plan.towers as { w: string; x: number; z: number; nx: number; nz: number; hw: number; d: number; k: string }[]).filter((t) => t.d > 3).map((t, i) => ({ id: 't' + i, wall: t.w, x: t.x, z: t.z, nx: t.nx, nz: t.nz, hw: t.hw, d: t.d, round: t.k === 'yuvarlak', y: section(wallOf(t.w), wallS(wallOf(t.w), t.x, t.z)).y })),
  // Mardin Kapı'nın iki yanındaki yuvarlak burçlar (OSM izi)
  ...([['mk-dogu', 411.8, 525.35, -0.284, 0.959, 8.6, 13.6], ['mk-bati', 364.8, 514.2, -0.07, 0.9975, 8.7, 12.3]] as [string, number, number, number, number, number, number][]).map(([id, x, z, nx, nz, hw, d]) => ({ id, wall: 'bati', x, z, nx, nz, hw, d, round: true, y: section(bati, wallS(bati, x, z)).y })),
];
/** Yedi Kardeş'in hemen doğusundaki burç: fotoğraftaki komşuluğa göre Nur Burcu */
export const NUR = TOWERS.filter((t) => t.wall === 'bati').reduce((a, b) => (hypot(a.x - 6.2, a.z - 709) < hypot(b.x - 6.2, b.z - 709) ? a : b));
/** Nur (Melikşah) Burcu, 1088–89: köşeli, yukarı doğru daralan yüksek gövde. Plan OSM'den, yükseklik ve daralma fotoğraflardan ölçüldü (yaklaşık) */
NUR.round = false; NUR.hw = 5.2; NUR.fw = 4.1;
export const NUR_G = terrain(NUR.x + NUR.nx * (NUR.d + 0.6), NUR.z + NUR.nz * (NUR.d + 0.6)), NUR_TOP = NUR_G + 16.4, NUR_YAZI = NUR_G + 5.8;
/** Ön yüzde nokta: u bakana göre sağa metre, y kot. Köşe yarı genişliği: nurK(y) */
export const nurK = (y: number) => NUR.fw! - 0.0357 * (y - NUR_G);
export const nurAt = (u: number, y: number, out = 0): V3 => { const f = NUR.d - 0.02 * (y - NUR_G) + out; return [NUR.x + NUR.nx * f + NUR.nz * u, y, NUR.z + NUR.nz * f - NUR.nx * u]; };
export function towerPoly(t: Tower, inset = 0, back = 0): V2[] {
  const hw = t.hw - inset, d = t.d - inset, P = (s: number, q: number): V2 => [t.x - t.nz * s + t.nx * q, t.z + t.nx * s + t.nz * q];
  if (!t.round) return [P(-hw, -back), P(hw, -back), P((t.fw ?? t.hw) - inset, d), P(inset - (t.fw ?? t.hw), d)];
  const r = min(hw, d), o: V2[] = [P(-hw, -back)], c = d - r; for (let i = 0; i <= 14; i++) { const a = Math.PI * (i / 14); o.push(P(-Math.cos(a) * hw, c + Math.sin(a) * r)); } o.push(P(hw, -back)); return o;
}

/* ===================== yapılar ===================== */
export interface Building { h: number; kind: number; p: V2[]; y: number }
/** Yapı temizlenen çevreler: kapı geçitleri, duraklar ve anıtlar (yalnız OSM'de tek tek çizilmemiş dolgu evler silinir) */
const CLEAR: [number, number, number][] = [[402, 512, 12], [404, 500, 9], [525, 580, 14], [515, 592, 12], [534, 588, 12], [YK.x - YK.nx * 14, YK.z - YK.nz * 14, 12], [UB.x - UB.nx * 20, UB.z - UB.nz * 20, 12]];
export const BUILDINGS: Building[] = (plan.buildings as number[][]).map((b) => { const p: V2[] = []; for (let i = 2; i < b.length; i += 2) p.push([b[i] / 2, b[i + 1] / 2]); return { h: b[0] / 10, kind: b[1], p, y: 0 }; }).filter((b) => {
  const [x0, z0, x1, z1] = box(b.p), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (b.kind === 1 && CLEAR.some(([x, z, r]) => hypot(clamp(x, x0, x1) - x, clamp(z, z0, z1) - z) < r)) return false;
  if (b.kind === 1 && cz > 200 && bati.st.some((q) => hypot(clamp(q.ix, x0, x1) - q.ix, clamp(q.iz, z0, z1) - q.iz) < 17)) return false;   // sur dibi bugün boş park şeridi
  b.y = Infinity; for (const [x, z] of [...b.p, [cx, cz] as V2]) b.y = min(b.y, terrain(x, z)); let hi = -Infinity; for (const [x, z] of b.p) hi = max(hi, terrain(x, z)); b.h += (hi - b.y) * 0.5; return true; });
export const ROADS = (plan.roads as number[][]).map((r) => { const p: V2[] = []; for (let i = 1; i < r.length; i += 2) p.push([r[i] / 2, r[i + 1] / 2]); return { w: r[0] / 10, p }; });
export const FIELDS = (plan.fields as number[][]).map((r) => { const p: V2[] = []; for (let i = 1; i < r.length; i += 2) p.push([r[i] / 2, r[i + 1] / 2]); return { k: r[0], p }; });
export const DAG = (plan.dag as number[][]).map(([x, z, r]) => ({ x, z, r }));
export const DAG_Y = terrain(522, -588);
/** Dağ Kapı: iki yuvarlak burç arasındaki kapı binası; açıklık 2,50 × 4,55 m */
export const DAG_GATE = (() => { const [a, b] = DAG, dx = b.x - a.x, dz = b.z - a.z, L = hypot(dx, dz), ux = dx / L, uz = dz / L, m = (a.r + L - b.r) / 2; return { x: a.x + ux * m, z: a.z + uz * m, nx: uz, nz: -ux, hw: (L - a.r - b.r) / 2 + 2, hd: 4, w: 2.5, h: 4.55, H: 11 }; })();

/* ===================== Keçi Burcu ===================== */
/** Plan OSM'den; güneydeki uç fotoğraflardaki gibi yuvarlak burç (OSM'nin beş köşesine oturan daire) */
export const KECI_C = { x: 503.4, z: 627.4, r: 9.2 };
export const KECI_POLY: V2[] = (() => { const p = plan.keci as V2[], N = 18, a0 = 3.838, a1 = 0.853; return [p[0], p[1], p[2], ...Array.from({ length: N + 1 }, (_, i): V2 => { const a = lerp(a0, a1, i / N); return [KECI_C.x + Math.cos(a) * KECI_C.r, KECI_C.z + Math.sin(a) * KECI_C.r]; }), p[8], p[9]]; })();
/** Burcun içi: kente bakan kapı, ayaklı ve tuğla kemerli salon. Taşıyıcı düzeni fotoğraflara ve tarife göre yaklaşık */
export const KECI_IN = (() => { const [a, b] = [KECI_POLY[0], KECI_POLY[1]], L = hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, y = terrain(x + nx * 0.8, z + nz * 0.8), ax = [-0.574, 0.819] as V2;
  return { x, z, nx, nz, L, y, w: 2.1, h: 3.2, th: 2.1, ax, sp: 5.4, hw: 0.62, spring: 4.2 }; })();
/** Salonun ayakları: eksen boyunca ızgara, duvardan uzak olanlar */
export const KECI_PIERS: V2[] = [];
export const KECI = { floor: terrain(521, 583) + 0.1, top: terrain(521, 583) + 9.6, stairA: [526.6, 582] as V2, stairB: [514.6, 596.5] as V2 };

/* ===================== köprü ===================== */
export const BRIDGE = { a: [-97, 2645] as V2, b: [-275, 2645] as V2, w: 6.2, arches: 10, water: riverAt(-190, 2645).y };
export function bridgeY(x: number): number { const t = clamp((x - BRIDGE.a[0]) / (BRIDGE.b[0] - BRIDGE.a[0]), 0, 1); return lerp(terrain(...BRIDGE.a), terrain(...BRIDGE.b), t) + 0.08 + 4 * 3.2 * t * (1 - t); }

/* ===================== döşemeler ===================== */
export interface Flight { a: V2; b: V2; w: number; y0: number; y1: number; land?: V2[] }
interface Deck { inside: (x: number, z: number) => boolean; y: (x: number, z: number) => number }
const decks = new Hash<Deck>(8), solids = new Hash<V2[]>(12);
const addSolid = (p: V2[]) => { const [a, b, c, d] = box(p); solids.add(a - 0.6, b - 0.6, c + 0.6, d + 0.6, p); };
const addDeck = (p: V2[], y: number | ((x: number, z: number) => number), hole?: (x: number, z: number) => boolean) => { const [a, b, c, d] = box(p), P = p; decks.add(a, b, c, d, { inside: (x, z) => x >= a - 1e-6 && x <= c + 1e-6 && z >= b - 1e-6 && z <= d + 1e-6 && (inPoly(P, x, z) || edgeDist(P, x, z) < 1e-3) && !hole?.(x, z), y: typeof y === 'number' ? () => y : y }); };
for (const b of BUILDINGS) addSolid(b.p);
const ngon = (x: number, z: number, r: number, n = 20): V2[] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r]);
for (const d of DAG) addSolid(ngon(d.x, d.z, d.r, 28));
{ const g = DAG_GATE; for (const k of [-1, 1]) addSolid([toWorld(g, k * g.hw, -g.hd), toWorld(g, k * g.hw, g.hd), toWorld(g, k * g.w / 2, g.hd), toWorld(g, k * g.w / 2, -g.hd)]); }

/** Sur üstüne çıkan taş merdivenler: iç yüze yaslı, tek kollu */
export const FLIGHTS: Flight[] = [];
function flight(w: Wall, s0: number, dir: 1 | -1) {   // s0: üst sahanlığın başı; dir: merdivenin iniş yönü
  const W = 1.9, L = 17, q = section(w, s0), e = section(w, s0 + dir * L), l = section(w, s0 - dir * 2.4), n = outward(w, s0 + dir * L / 2), P = (c: Station, k: number): V2 => [c.ix - n[0] * k, c.iz - n[1] * k];
  const a = P(e, W / 2), b = P(q, W / 2), y0 = terrain(...a), y1 = q.y;
  FLIGHTS.push({ a, b, w: W, y0, y1, land: [P(q, W), P(l, W), P(l, -0.9), P(q, -0.9)] });
}
const sYK = wallS(bati, YK.x, YK.z), sUB = wallS(bati, UB.x, UB.z);
flight(bati, MARDIN_S + 30, 1); flight(bati, sYK - 34, -1); flight(bati, sYK + 150, 1); flight(bati, sUB - 40, -1);
FLIGHTS.push({ a: KECI.stairA, b: KECI.stairB, w: 1.9, y0: terrain(...KECI.stairA), y1: KECI.top, land: [[513.6, 595.6], [517.4, 598.2], [514.4, 602.6], [511.2, 600.6]] });
for (const f of FLIGHTS) {
  const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = hypot(dx, dz), ux = dx / L, uz = dz / L, h = f.w / 2, q = (k: number, m: number, o: number): V2[] => [[f.a[0] - ux * o - uz * k, f.a[1] - uz * o + ux * k], [f.b[0] + ux * m - uz * k, f.b[1] + uz * m + ux * k], [f.b[0] + ux * m + uz * k, f.b[1] + uz * m - ux * k], [f.a[0] - ux * o + uz * k, f.a[1] - uz * o - ux * k]];
  addSolid(q(h, 0, -0.9)); if (f.land) addSolid(f.land);
  addDeck(q(h - 0.25, 0.4, 0), (x, z) => lerp(f.y0, f.y1, clamp(((x - f.a[0]) * ux + (z - f.a[1]) * uz) / L, 0, 1))); if (f.land) addDeck(f.land, f.y1);
}
for (const w of WALLS) for (let i = 1; i < w.st.length; i++) { const a = w.st[i - 1], b = w.st[i];
  addSolid([[a.ox, a.oz], [b.ox, b.oz], [b.ix, b.iz], [a.ix, a.iz]]);
  const q = (s: Station, k: number, back: boolean): V2 => { const th = hypot(s.ox - s.ix, s.oz - s.iz), t = back ? 1 - k / th : k / th; return [lerp(s.ox, s.ix, t), lerp(s.oz, s.iz, t)]; }, L2 = (b.s - a.s) || 1, ux = ((b.ox + b.ix) - (a.ox + a.ix)) / 2 / L2, uz = ((b.oz + b.iz) - (a.oz + a.iz)) / 2 / L2, cx = (a.ox + a.ix) / 2, cz = (a.oz + a.iz) / 2;
  addDeck([q(a, 0.6, false), q(b, 0.6, false), q(b, 0.4, true), q(a, 0.4, true)], (x, z) => lerp(a.y, b.y, clamp(((x - cx) * ux + (z - cz) * uz) / L2, 0, 1))); }
for (const o of OPENINGS) { const w = wallOf(o.wall), a = section(w, o.s - o.w / 2 + 0.4), b = section(w, o.s + o.w / 2 - 0.4), n = outward(w, o.s), e = 0.9; addDeck([[a.ox + n[0] * e, a.oz + n[1] * e], [b.ox + n[0] * e, b.oz + n[1] * e], [b.ix - n[0] * e, b.iz - n[1] * e], [a.ix - n[0] * e, a.iz - n[1] * e]], terrain); }
{ const g = DAG_GATE, w = g.w / 2 - 0.35, e = g.hd + 0.9; addDeck([toWorld(g, -w, -e), toWorld(g, w, -e), toWorld(g, w, e), toWorld(g, -w, e)], terrain); }
{ const e = 0.42; addDeck([toWorld(MK, -MK.iw / 2 + e, -MK.door - 0.3), toWorld(MK, MK.iw / 2 - e, -MK.door - 0.3), toWorld(MK, MK.iw / 2 - e, -MK.len - 0.9), toWorld(MK, -MK.iw / 2 + e, -MK.len - 0.9)], terrain); addSolid([toWorld(MK, -MK.hw, -4), toWorld(MK, MK.hw, -4), toWorld(MK, MK.hw, -MK.len), toWorld(MK, -MK.hw, -MK.len)]); }
for (const t of TOWERS) { addSolid(towerPoly(t)); if (t !== NUR) addDeck(towerPoly(t, 0.75, 1.0), t.y); }
/** Büyük burçlar: geçit, yarık merdiven, teras; Yedi Kardeş'in içinde salon */
export const SLOT = { w: 1.9, len: 9.6 };
export const HALL = { f0: -5.5, f1: 1.5, hw: 7, h: 9, y: YK.back, door: 1.9, nicheD: 3.2, nicheW: 7.2, col: 1.25 };
const disc = (b: Big, r: number, f0: number): V2[] => { const o: V2[] = [], h = Math.sqrt(max(0, r * r - f0 * f0)), a0 = Math.atan2(f0, h); for (let i = 0; i <= 40; i++) { const a = a0 + (Math.PI - 2 * a0) * (i / 40); o.push(toWorld(b, Math.cos(a) * r, Math.sin(a) * r)); } return o; };
const rect = (b: Big, s0: number, s1: number, f0: number, f1: number): V2[] => [toWorld(b, s0, f0), toWorld(b, s1, f0), toWorld(b, s1, f1), toWorld(b, s0, f1)];
export const bigPoly = (b: Big, r: number, f0: number) => disc(b, r, f0);
for (const b of BIGS) {
  addSolid(disc(b, b.r, -b.a)); const e0 = b.fp - 0.4, e1 = b.fp + SLOT.len;
  addDeck(disc(b, b.r - 0.7, -b.a + 0.5).filter((p) => local(b, ...p)[1] < b.fp - 0.3).concat([]).length ? disc(b, b.r - 0.7, -b.a + 0.5) : [], b.walk, (x, z) => local(b, x, z)[1] > b.fp - 0.35);
  addDeck(disc(b, b.r - 1.5, b.fp + 0.7), b.top, (x, z) => { const [s, f] = local(b, x, z); return abs(s - b.slot) < SLOT.w / 2 + 0.25 && f < e1; });
  addDeck(rect(b, b.slot - SLOT.w / 2 + 0.35, b.slot + SLOT.w / 2 - 0.35, e0 - 0.2, e1 + 0.5), (x, z) => lerp(b.walk, b.top, clamp((local(b, x, z)[1] - b.fp) / SLOT.len, 0, 1)));
}
{ const h = HALL, y = h.y, col = (x: number, z: number) => { const [s, f] = local(YK, x, z); return f > h.f1 - 0.1 && hypot(abs(s) - h.col, f - h.f1 - 0.45) < 0.62; };
  addDeck(rect(YK, -h.door / 2 + 0.35, h.door / 2 - 0.35, -YK.a - 1.3, h.f0 + 0.6), y); addDeck(rect(YK, -h.hw + 0.45, h.hw - 0.45, h.f0 + 0.45, h.f1 - 0.35), y); addDeck(rect(YK, -h.nicheW / 2 + 0.45, h.nicheW / 2 - 0.45, h.f1 - 0.5, h.f1 + h.nicheD - 0.45), y, col); }
addSolid(KECI_POLY); addDeck(shrink(KECI_POLY, 0.9), KECI.top);
export const KECI_HALL = shrink(KECI_POLY, KECI_IN.th);
{ const k = KECI_IN, o: V2 = [521, 608], u = k.ax, v: V2 = [-u[1], u[0]]; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = o[0] + u[0] * i * k.sp + v[0] * j * k.sp, z = o[1] + u[1] * i * k.sp + v[1] * j * k.sp; if (inPoly(KECI_HALL, x, z) && edgeDist(KECI_HALL, x, z) > 1.7 && hypot(x - KECI_C.x, z - KECI_C.z) > KECI_C.r - 1.5) KECI_PIERS.push([x, z]); }
  addDeck(shrink(KECI_POLY, k.th + 0.45), k.y, (x, z) => KECI_PIERS.some((p) => max(abs((x - p[0]) * u[0] + (z - p[1]) * u[1]), abs((x - p[0]) * v[0] + (z - p[1]) * v[1])) < k.hw + 0.4));
  addDeck([toWorld(k, -k.w / 2 + 0.4, 1.3), toWorld(k, k.w / 2 - 0.4, 1.3), toWorld(k, k.w / 2 - 0.4, -k.th - 0.7), toWorld(k, -k.w / 2 + 0.4, -k.th - 0.7)], k.y); }
/** Burcun oturduğu bazalt kayalık: çevre boyunca üst kot ve dışa taşma */
export const ROCK = (() => { const o: { x: number; z: number; nx: number; nz: number; s: number; top: number; lo: number; out: number }[] = []; let s = 0; KECI_POLY.forEach((a, i) => { const b = KECI_POLY[(i + 1) % KECI_POLY.length], L = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 0.5), arc = i >= 3 && i < 21; for (let k = 0; k < n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n); let nx = (b[1] - a[1]) / -L, nz = (b[0] - a[0]) / L; if (arc) { nx = (x - KECI_C.x) / KECI_C.r; nz = (z - KECI_C.z) / KECI_C.r; const l = hypot(nx, nz); nx /= l; nz /= l; } const t = terrain(x + nx * 4, z + nz * 4), top = KECI.floor - 2.6; o.push({ x, z, nx, nz, s: s + (L * k) / n, top, lo: t - 1.2, out: i === 0 || i === KECI_POLY.length - 1 ? 0 : 4.2 * clamp((top - t) / 6.5, 0, 1) }); } s += L; }); return o; })();
addSolid(ROCK.filter((_, i) => i % 5 === 0).map((q): V2 => [q.x + q.nx * max(0, q.out - 0.7), q.z + q.nz * max(0, q.out - 0.7)]));
{ const [ax, az] = BRIDGE.a, [bx] = BRIDGE.b, h = BRIDGE.w / 2; addSolid([[ax - 6, az - h], [bx + 6, az - h], [bx + 6, az + h], [ax - 6, az + h]]); addDeck([[ax + 1.2, az - h + 0.8], [bx - 1.2, az - h + 0.8], [bx - 1.2, az + h - 0.8], [ax + 1.2, az + h - 0.8]], (x) => bridgeY(x)); }
/** Çokgeni ağırlık merkezine doğru değil, kenarlarından içeri çeker (küçük değerler için yeterli) */
export function shrink(p: V2[], k: number): V2[] { let A = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) A += p[j][0] * p[i][1] - p[i][0] * p[j][1]; const sg = A > 0 ? 1 : -1;
  return p.map((c, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], n = (u: V2, v: V2): V2 => { const dx = v[0] - u[0], dz = v[1] - u[1], L = hypot(dx, dz) || 1; return [(-dz / L) * sg, (dx / L) * sg]; }, n1 = n(a, c), n2 = n(c, b), m: V2 = [n1[0] + n2[0], n1[1] + n2[1]], q = 2 / max(0.5, m[0] * m[0] + m[1] * m[1]); return [c[0] + m[0] * k * q, c[1] + m[1] * k * q]; }); }

/** Katı cisme uzaklık: içindeyse ya da `m`'den yakınsa doğru */
export function solid(x: number, z: number, m = 0.42): boolean { for (const p of solids.at(x, z)) if (inPoly(p, x, z) || edgeDist(p, x, z) < m) return true; return false; }
const STEP = 0.55;

/* ===================== park: yaya yolları, çimen, lamba ve banklar ===================== */
const half = (r: number[]) => { const p: V2[] = []; for (let i = 0; i < r.length; i += 2) p.push([r[i] / 2, r[i + 1] / 2]); return p; };
/** Mardin Kapı'dan dışarı uzanan taş yol ile OSM'deki yaya yolları ve çimenler */
export const PARK = { way: [[toWorld(MK, 0, -MK.len - 6), toWorld(MK, 0, 8), START_PT], ...(park.way as number[][]).map(half)] as V2[][], grass: (park.grass as number[][]).map(half) };
/** Sokak lambaları (x, z, yolun yönü) ve banklar: yerleri temsilî */
export const LAMPS: [number, number, number][] = [], BENCHES: [number, number, number][] = [];
{ const put = (p: V2[], w: number, gap: number, bench: boolean) => { let left = gap * 0.4, k = 0; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; while (left <= L) { const sd = k++ % 2 ? 1 : -1, x = a[0] + ux * left - uz * w * sd, z = a[1] + uz * left + ux * w * sd, an = Math.atan2(uz * sd, -ux * sd) ; left += gap; if (inSur(x, z) || solid(x, z, 1.6) || SEEN.some(([q, r]) => hypot(q - x, r - z) < 7)) continue; LAMPS.push([x, z, Math.atan2(uz * sd, -ux * sd)]); if (bench) { const e = 4, bx = x + ux * e, bz = z + uz * e; if (!solid(bx, bz, 1.4)) BENCHES.push([bx, bz, an]); } } left -= L; } };
  const SEEN: V2[] = [toWorld(MK, 0, 10), toWorld(MK, 0, 30), START_PT]; PARK.way.slice(1).forEach((p) => put(p, 2.1, 34, true));
  for (const r of ROADS) if (r.w >= 3.2 && r.p.some(([x, z]) => z > 330 && z < 860 && x > -160 && x < 760)) put(r.p, r.w + 1.1, 38, false);
  for (const [x, z] of LAMPS) addSolid([[x - 0.08, z - 0.08], [x + 0.08, z - 0.08], [x + 0.08, z + 0.08], [x - 0.08, z + 0.08]]);
  for (const [x, z] of BENCHES) addSolid([[x - 0.4, z - 0.4], [x + 0.4, z - 0.4], [x + 0.4, z + 0.4], [x - 0.4, z + 0.4]]); }

/* ===================== gezinti sınırı ===================== */
/** Sur içinde yürünen şerit: Mardin Kapı'dan Ulu Beden'in ardına, sur dibinden RING metre; burç arkalarında küçük alanlar */
export const RING = 11;
const ringS = [0, sUB + 34], ringPts: V2[] = []; for (let s = ringS[0]; s <= ringS[1]; s += 2) { const q = section(bati, s); ringPts.push([q.ix, q.iz]); }
const ringDisc: [number, number, number][] = BIGS.map((b) => { const [x, z] = toWorld(b, 0, -b.a - 4); return [x, z, 10]; });
const ringHash = new Hash<V2>(RING + 3); for (const [x, z] of ringPts) ringHash.add(x - RING - 1, z - RING - 1, x + RING + 1, z + RING + 1, [x, z]);
/** Şeridin kenarına uzaklık: eksi içeride, artı kentte */
export function ringDist(x: number, z: number): number { let d = 99; for (const p of ringHash.at(x, z)) d = min(d, hypot(p[0] - x, p[1] - z) - RING); for (const [a, b, r] of ringDisc) d = min(d, hypot(a - x, b - z) - r); return d; }
/** Kent: görünür ama girilmez */
export const inCity = (x: number, z: number) => inSur(x, z) && ringDist(x, z) > 0;
/** Sınırı gösteren alçak babalar ve zincirler: şeridin kente bakan kenarı ile surun yıkık olduğu açık aralıklar */
export const CHAINS: V2[][] = (() => {
  const runs: V2[][] = [], free = ([x, z]: V2) => z > BOUNDS.z0 && !solid(x, z, 0.3), split = (p: V2[], ok: (q: V2) => boolean) => { let r: V2[] = []; const end = () => { if (r.length > 1) runs.push(r); r = []; }; for (const q of p) { if (!ok(q)) { end(); continue; } const l = r[r.length - 1]; if (l && hypot(l[0] - q[0], l[1] - q[1]) > 4) end(); if (!r.length || hypot(r[r.length - 1][0] - q[0], r[r.length - 1][1] - q[1]) > 1.7) r.push(q); } end(); };
  const edge = (q: V2) => inSur(...q) && ringDist(...q) > -0.12 && free(q), line: V2[] = [];
  for (let s = ringS[0]; s <= ringS[1]; s += 1) { const q = section(bati, s), n = outward(bati, s); line.push([q.ix - n[0] * RING, q.iz - n[1] * RING]); }
  split(line, edge); const arc = (x: number, z: number, r: number) => split(Array.from({ length: 73 }, (_, i): V2 => [x + Math.cos(i * 0.08727) * r, z + Math.sin(i * 0.08727) * r]), edge);
  for (const s of ringS) { const q = section(bati, s); arc(q.ix, q.iz, RING); } for (const [x, z, r] of ringDisc) arc(x, z, r);
  const gap: V2[] = []; SUR_POLY.forEach((a, i) => { const b = SUR_POLY[(i + 1) % SUR_POLY.length], L = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L); for (let k = 0; k < n; k++) gap.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); });
  split(gap, (q) => ringDist(...q) > -0.12 && free(q)); return runs;
})();
/** y yüksekliğindeki oyuncunun (x,z)'de basabileceği döşeme; yoksa null */
export function floorAt(x: number, z: number, y: number, up = STEP, down = STEP): number | null {
  if (x < BOUNDS.x0 || x > BOUNDS.x1 || z < BOUNDS.z0 || z > BOUNDS.z1) return null;
  let best: number | null = null; for (const d of decks.at(x, z)) if (d.inside(x, z)) { const v = d.y(x, z); if (v <= y + up && v >= y - down && (best === null || v > best)) best = v; }
  { const t = terrain(x, z); if (t <= y + up && t >= y - down && (best === null || t > best) && !solid(x, z) && !inCity(x, z) && (z < 1900 && x < 1300 || t > riverAt(x, z).y + 0.15)) best = t; }
  return best;
}
/** Bulunulan kattan yürüyüş; engelde duvar boyunca kayar */
export function move(p: V3, dx: number, dz: number): V3 {
  let [x, y, z] = p; const n = max(1, Math.ceil(hypot(dx, dz) / 0.3));
  for (let i = 0; i < n; i++) { let f = floorAt(x + dx / n, z, y); if (f !== null) { x += dx / n; y = f; } f = floorAt(x, z + dz / n, y); if (f !== null) { z += dz / n; y = f; } }
  return [x, y, z];
}
