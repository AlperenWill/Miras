/**
 * Kyzikos (Balıkesir · Erdek) — saf veri: gerçek arazi, Hadrian Tapınağı'nın höyüğü ve amfiteatr vadisi, yürüme kuralları, duraklar (three.js'siz, test edilir).
 *
 * Eksenler: +x doğu, −z kuzey, ölçü metre. (0,0) tapınağın güney uzun kenarının ortası; y = 0 tapınağın mermer zemin döşemesi (denizden ~6,5 m).
 * Amfiteatr gerçek yerindedir (tapınağın ~1,6 km kuzeydoğusu); oyuncu oraya düğmeyle geçer. Kaynaklar ve temsilî olanlar: docs/KYZIKOS.md
 */
import ARAZI from './arazi.json';
export type V2 = [number, number];
export type Rect = { x0: number; x1: number; z0: number; z1: number };
export const inR = (r: Rect, x: number, z: number, m = 0) => x > r.x0 + m && x < r.x1 - m && z > r.z0 + m && z < r.z1 - m;
export const sm = (a: number, b: number, t: number) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
/** Yumuşak iki boyutlu gürültü, −1…1 */
export function n2(x: number, z: number) { const h = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }, i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }

/* ===================== gerçek arazi (iç içe iki ızgara) ===================== */
export interface Grid { x0: number; z0: number; d: number; k: number; h: Int16Array }
function dec(g: { x0: number; z0: number; d: number; k: number; h: string }): Grid { const s = atob(g.h), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return { ...g, h: new Int16Array(b.buffer) }; }
export const UZAK = dec(ARAZI.uzak), ORTA = dec(ARAZI.orta), SEA = -6.5;
export function sample(g: Grid, x: number, z: number) { const u = Math.max(0, Math.min(g.k - 1.001, (x - g.x0) / g.d)), v = Math.max(0, Math.min(g.k - 1.001, (z - g.z0) / g.d)), i = Math.floor(u), j = Math.floor(v), f = u - i, w = v - j, a = (p: number, q: number) => g.h[q * g.k + p] / 20; return (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - w) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * w; }
/** Ayrıntılı zemin parçaları: ORTA ızgarasının hücrelerine tam oturur */
export const PATCH = { tapinak: { x0: -200, x1: 200, z0: -175, z1: 125 }, amfi: { x0: 1000, x1: 1400, z0: -1350, z1: -950 } } satisfies Record<string, Rect>;
const edge = (r: Rect, x: number, z: number) => sm(0, 14, Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z));

/* ===================== Hadrian Tapınağı: höyük, basamaklar, galeriler ===================== */
/** Podyum: kazıda ölçülen güney uzunluğu 116,23 m; kısa kenar 62 m (haber tahmini; kazı ekibi 70 m'ye yakın diyor) */
export const POD: Rect = { x0: -58, x1: 58, z0: -62, z1: 0 };
export const CREST = 4.05, STEP = { n: 9, h: 0.45, t: 0.6 };
/** Beşinci basamaktaki 15 havalandırma boşluğu; bir numaralı galeriye açılır */
export const VENTS = Array.from({ length: 15 }, (_, i) => -51.4 + 6.85 * (i + 1) - 3.4);
/** Tonozlu galeriler (7'sinden bugün görülebilen 3'ü); doğu ucundan girilir */
export const GAL: Rect[] = [{ x0: -14, x1: 58, z0: -9.4, z1: -6.2 }, { x0: 26, x1: 58, z0: -15.4, z1: -12.2 }, { x0: 40, x1: 58, z0: -21.4, z1: -18.2 }];
export const LINK: Rect = { x0: 33.6, x1: 35.6, z0: -12.2, z1: -9.4 };
export const SPRING = 2.3, CROWN = 3.9;
export const inGallery = (x: number, z: number) => GAL.some((g) => inR(g, x, z, -0.05)) || inR(LINK, x, z, -0.06);
/** Kazılmamış batı ucu: basamaklar toprak altında, buradan höyüğe çıkılır */
export const WEST = -40;
export function mound(x: number, z: number) {
  if (x > 57.5 || z > 6) return 0;
  const top = CREST + 2.5 * sm(-6, -20, z) + n2(x * 0.09, z * 0.09) * 0.55 * sm(-6, -14, z) + n2(x * 0.3 + 9, z * 0.3) * 0.12;
  const s = Math.max(0, -z * 0.75), n = Math.max(0, (z + 76) * 0.47), w = Math.max(0, (x + 74) * 0.42);
  return Math.min(top, s, n, w);
}
function templeY(x: number, z: number) {
  const r = Math.max(x - 100, -90 - x, z - 66, -88 - z, 0), b = sample(ORTA, x, z), flat = 0.05 * n2(x * 0.2, z * 0.2) * sm(5, 9, z);
  return flat * (1 - sm(0, 24, r)) + b * sm(2, 40, r) + mound(x, z);
}
/** Yol: Bandırma–Erdek karayolu (uydu görüntüsünden) */
export const roadZ = (x: number) => 91 + 0.105 * x;
/** Kireç kuyusu: çap 3,30 m, derinlik 2,50 m (kazı çizimindeki yeri) */
export const KILN = { c: [74, -33] as V2, r: 1.65, depth: 2.5 };
/** Dev Korinth başlığı: 2,5 m yüksek, 1,9 m çap, ~20 ton; bugünkü gibi ters durur */
export const CAPITAL = { c: [66, 9] as V2, r: 1.55 };
export const LION = { c: [37, 8.6] as V2, r: 1.0 };
export const DRUM = { c: [16, 8.4] as V2, r: 1.15 };
/** Kazıda çıkan irili ufaklı mermer bloklar */
export interface Block { x: number; z: number; w: number; h: number; d: number; ry: number; rx: number; rz: number; kind: 0 | 1 | 2 | 3; r: number }
export const BLOCKS: Block[] = (() => { const r = rng(91), out: Block[] = [], free = (x: number, z: number, m: number) => [CAPITAL, LION, DRUM].every((o) => Math.hypot(o.c[0] - x, o.c[1] - z) > o.r + m + 1.3) && ![[-22, 2.2], [26, 1.8], [52, 1.8]].some(([c, w]) => Math.abs(x - c) < w + m);
  for (let i = 0; i < 900 && out.length < 190; i++) { const x = -42 + r() * 98, z = 8.2 + Math.pow(r(), 0.8) * 13, big = r() < 0.3, w = big ? 1.5 + r() * 1.3 : 0.6 + r() * 0.8, h = big ? 0.8 + r() * 0.8 : 0.4 + r() * 0.5, d = big ? 0.9 + r() * 0.8 : 0.5 + r() * 0.6, R = Math.max(w, d) * 0.5;
    if (!free(x, z, R) || out.some((b) => Math.hypot(b.x - x, b.z - z) < (b.r + R) * 0.8)) continue; out.push({ x, z, w, h, d, ry: r() * 6.3, rx: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.6, kind: big ? ((1 + Math.floor(r() * 3)) as 1 | 2 | 3) : 0, r: R }); }
  return out; })();
/** Kazıdan çıkan molozun yığıldığı uzun set */
export const SPOIL: Rect = { x0: -46, x1: 50, z0: 25, z1: 30 };
export const spoilY = (x: number, z: number) => { const u = 1 - Math.abs(z - 27.5) / 3.1, e = Math.min(x + 47.5, 51.5 - x); return u <= 0 || e <= 0 ? 0 : (2.1 + n2(x * 0.35, 3) * 0.45) * sm(0, 0.75, u) * sm(0, 3, e); };

/* ===================== amfiteatr: Kleite deresi vadisi ===================== */
/** Dış elips 155 × 180 m (Kültür Envanteri); doğu–batı oturma yerleri yamaca, kuzey–güney ayaklara oturur */
export const AMFI = { c: [1199, -1158] as V2, a: 77.5, b: 90, y: 43.5, arena: 0.36, rise: 21 };
const DERE: [number, number, number][] = [[-200, 2, 51], [-80, 2, 47.4], [0, -4, 43], [80, -20, 38.6], [130, -38, 35.2], [210, -92, 32]];
export function stream(dz: number): [number, number] { let i = 1; while (i < DERE.length - 1 && dz > DERE[i][0]) i++; const [a, b] = [DERE[i - 1], DERE[i]], t = Math.max(0, Math.min(1, (dz - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * sm(0, 1, t), a[2] + (b[2] - a[2]) * t]; }
export const ell = (x: number, z: number) => Math.hypot((x - AMFI.c[0]) / AMFI.a, (z - AMFI.c[1]) / AMFI.b);
const bowl = (e: number) => AMFI.y + AMFI.rise * Math.max(0, (e - AMFI.arena) / (1 - AMFI.arena));
function amfiY(x: number, z: number) {
  const D = sample(ORTA, x, z), dx = x - AMFI.c[0], dz = z - AMFI.c[1], e = ell(x, z), k = edge(PATCH.amfi, x, z), side = sm(0.3, 0.7, Math.abs(dx / AMFI.a) / Math.max(e, 0.01)), [sx, sy] = stream(dz);
  let h = D + Math.max(-6, Math.min(6, bowl(e) - D)) * side * (1 - sm(0.95, 1.3, e)); h = h + (AMFI.y - h) * (1 - sm(0.26, 0.62, e)); h += (n2(x * 0.12, z * 0.12) * 0.5 + n2(x * 0.4, z * 0.4) * 0.12) * sm(0.3, 0.6, e);
  h = sy + (h - sy) * sm(1.6, 8, Math.abs(dx - sx)); return D + (h - D) * k;
}
/** Ayakta kalan moloz ayaklar: [dx, dz, en, derinlik, yükseklik, dönüş, tonoz üzengisi] — fotoğraflardaki dağılıma göre, yerleri yaklaşık */
export interface Pier { x: number; z: number; w: number; d: number; h: number; ry: number; lean: number; seed: number }
export const PIERS: Pier[] = ([[14, 80, 5.2, 7.5, 18, 0.16, 1.4, 1], [-44, 70, 6.5, 6, 13, -0.55, 0.6, 2], [-53, 63, 4, 5.5, 11, -0.7, 0.5, 3], [32, 74, 4.5, 6, 9, 0.4, 0.5, 4], [-27, -81, 5, 6.5, 12, 0.3, 0.9, 5], [24, -82, 4.6, 6, 8.5, -0.25, 0.5, 6]] as number[][]).map(([dx, dz, w, d, h, ry, lean, seed]) => ({ x: AMFI.c[0] + dx, z: AMFI.c[1] + dz, w, d, h, ry, lean, seed }));

/* ===================== ağaçlar ===================== */
export interface Tree { x: number; z: number; s: number; ry: number; kind: 'zeytin' | 'defne' | 'kavak' }
export const TREES: Tree[] = (() => { const r = rng(17), out: Tree[] = [], put = (x: number, z: number, s: number, kind: Tree['kind'], gap: number) => { if (out.every((t) => Math.hypot(t.x - x, t.z - z) > gap)) out.push({ x, z, s, ry: r() * 6.3, kind }); };
  for (let i = 0; i < 46; i++) put(-15 + r() * 71, -23.4 - r() * 1.6, 0.6 + r() * 0.5, 'defne', 1.1);                    // galerilerin üstündeki çalı kuşağı
  for (let i = 0; i < 34; i++) put(-14.6 + r() * 1.2, -6.6 - r() * 17, 0.5 + r() * 0.4, 'defne', 1.1);
  for (let i = 0; i < 60; i++) { const x = -52 + r() * 106, z = -28 - r() * 42; if (Math.hypot(x + 6, z + 38) > 7 && Math.abs(z + 38) > 1.8) put(x, z, 0.5 + r() * 0.8, 'defne', 3.4); }
  for (let i = 0; i < 40; i++) { const x = 18 + r() * 34, z = -7 - r() * 14; put(x, z, 0.4 + r() * 0.35, 'defne', 2.2); }
  for (let i = 0; i < 9; i++) put(-70 + i * 17 + r() * 6, -96 - r() * 12, 0.9 + r() * 0.35, 'kavak', 4);
  for (const [x, z] of [[92, -58], [96, -20], [88, 52], [-76, 40], [-80, 6], [-78, -50], [98, 20], [-62, 58]]) put(x, z, 0.9 + r() * 0.4, 'zeytin', 4);
  for (let i = 0; i < 520; i++) { const a = r() * 6.3, d = 28 + r() * 160, x = AMFI.c[0] + Math.cos(a) * d, z = AMFI.c[1] + Math.sin(a) * d, dz = z - AMFI.c[1], dx = x - AMFI.c[0]; if (!inR(PATCH.amfi, x, z, 6) || Math.abs(dx - stream(dz)[0]) < (dz > 60 ? 9 : 11) || ell(x, z) < 0.44 || PIERS.some((p) => Math.hypot(p.x - x, p.z - z) < 6.5)) continue; const maki = r() < 0.35; put(x, z, maki ? 0.8 + r() * 0.8 : 0.8 + r() * 0.5, maki ? 'defne' : 'zeytin', 6.2); }
  return out; })();
const TRUNK = { zeytin: 0.45, defne: 0.5, kavak: 0.4 };

/* ===================== zemin ve yürüme ===================== */
export type Yer = 'tapinak' | 'amfi';
export const yerOf = (x: number): Yer => (x > 600 ? 'amfi' : 'tapinak');
/** Çizilen arazinin yüksekliği (galerilerin üstü höyüktür) */
export function terrainY(x: number, z: number) { return inR(PATCH.amfi, x, z) ? amfiY(x, z) : inR(PATCH.tapinak, x, z) ? sample(ORTA, x, z) * (1 - edge(PATCH.tapinak, x, z)) + templeY(x, z) * edge(PATCH.tapinak, x, z) : sample(ORTA, x, z); }
/** Oyuncunun bastığı yükseklik */
export function groundY(x: number, z: number) { return inGallery(x, z) ? 0 : terrainY(x, z); }
/** Zaman merceğinde bastığı yer: tapınağın düzgün podyumu ya da amfiteatrın basamakları */
export function lensY(x: number, z: number) {
  if (yerOf(x) === 'amfi') { const e = ell(x, z); return e > 1 || Math.abs(x - AMFI.c[0]) < 5 && e > AMFI.arena ? Math.min(groundY(x, z), AMFI.y + (groundY(x, z) - AMFI.y) * sm(0.9, 1, e)) : Math.max(bowl(e), AMFI.y); }
  const i = Math.min(x - POD.x0, POD.x1 - x, z - POD.z0, POD.z1 - z); return i > 0 ? Math.min(CREST, i * 0.75) : mound(x, z) > 0 ? 0 : groundY(x, z);
}
export const AREA: Record<Yer, Rect> = { tapinak: { x0: -84, x1: 104, z0: -86, z1: 68 }, amfi: { x0: AMFI.c[0] - 150, x1: AMFI.c[0] + 150, z0: AMFI.c[1] - 130, z1: AMFI.c[1] + 150 } };
export function walkable(x: number, z: number): boolean {
  const y = yerOf(x); if (!inR(AREA[y], x, z)) return false;
  for (const t of TREES) if (Math.abs(t.x - x) < 1 && Math.hypot(t.x - x, t.z - z) < TRUNK[t.kind] * t.s + 0.25) return false;
  if (y === 'amfi') { if (Math.hypot(x - AMFI.c[0], z - AMFI.c[1]) > 148) return false; for (const p of PIERS) { const c = Math.cos(p.ry), s = Math.sin(p.ry), dx = x - p.x, dz = z - p.z, u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) < p.w / 2 + 0.7 && Math.abs(v) < p.d / 2 + 0.7) return false; } return true; }
  if (GAL.some((g) => inR({ ...g, x1: g.x1 + 1.2 }, x, z, 0.4)) || (x > LINK.x0 + 0.4 && x < LINK.x1 - 0.4 && z > -13 && z < -8.8)) return true;
  if (x > 57.2 && x < 58.8 && z > -77 && z < 0.4) return false;                                          // doğu duvarı
  if (x > -15 && x < 58 && z > -23.6 && z < -4.8) return false;                                          // galerilerin üstü (sık çalı)
  if (Math.hypot(x - KILN.c[0], z - KILN.c[1]) < KILN.r + 0.55) return false;
  for (const o of [CAPITAL, LION, DRUM]) if (Math.hypot(x - o.c[0], z - o.c[1]) < o.r + 0.3) return false;
  if (inR(SPOIL, x, z, -0.7)) return false;
  if (z > 6 && z < 24) for (const b of BLOCKS) if (Math.hypot(x - b.x, z - b.z) < b.r + 0.2) return false;
  return true;
}
export function slide(p: V2, dx: number, dz: number, ok = walkable): V2 { let [x, z] = p; if (ok(x + dx, z)) x += dx; if (ok(x, z + dz)) z += dz; return [x, z]; }

/* ===================== zaman merceği ===================== */
/** Canlandırma: 8 × 16 sütunlu, çift sıra sütunlu (dipteros) tapınak; hx/hz dış sıranın yarı ölçüleri, n* kutsal odanın kapalı gövdesi */
export const RC = { hx: 51.9, hz: 23.1, nx0: -38, nx1: 31, nz: 12.2 };
export function reconColumns(): V2[] { const out: V2[] = [], zc = (POD.z0 + POD.z1) / 2, dx = (2 * RC.hx) / 15, dz = (2 * RC.hz) / 7; for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) if (i < 2 || i > 13 || j < 2 || j > 5) out.push([-RC.hx + i * dx, zc - RC.hz + j * dz]); return out; }
const COLS = reconColumns();
/** Mercek açıkken yürünen yer: kalıntılar değil, canlandırmanın sütunları ve duvarları engeldir */
export function lensWalk(x: number, z: number): boolean {
  const y = yerOf(x); if (!inR(AREA[y], x, z)) return false;
  if (y === 'amfi') { const e = ell(x, z), g = Math.abs(x - AMFI.c[0]); if (Math.hypot(x - AMFI.c[0], z - AMFI.c[1]) > 148) return false; if (e > 0.965 && e < 1.05) return g < 2; if (e > AMFI.arena && e <= 0.965 && g > 4.6 && g < 5.4) return false; return !(e > AMFI.arena - 0.02 && e < AMFI.arena + 0.015 && g > 5); }
  if (Math.hypot(x - KILN.c[0], z - KILN.c[1]) < KILN.r + 0.55) return false;
  if (x > RC.nx0 - 0.7 && x < RC.nx1 + 0.9 && Math.abs(z - (POD.z0 + POD.z1) / 2) < RC.nz + 0.7) return false;
  return !COLS.some((c) => Math.abs(c[0] - x) < 1.8 && Math.hypot(c[0] - x, c[1] - z) < 1.75);
}
export function near(ok: (x: number, z: number) => boolean, x: number, z: number): V2 { for (let r = 0; r < 30; r += 0.5) for (let a = 0; a < 6.28; a += r ? Math.min(1, 0.6 / r) : 7) { const p: V2 = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (ok(...p)) return p; } return [x, z]; }
export const LENS_TARGETS: { id: string; name: string }[] = [{ id: 'tapinak', name: 'Hadrian Tapınağı' }, { id: 'amfi', name: 'Amfiteatr' }];
export function lensTargetsAt(x: number, z: number): string[] { if (yerOf(x) === 'amfi') return Math.hypot(x - AMFI.c[0], z - AMFI.c[1]) < 140 ? ['amfi'] : []; return inGallery(x, z) ? [] : Math.hypot(x, z + 31) < 112 ? ['tapinak'] : []; }

/* ===================== duraklar ===================== */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: [number, number, number] }
const SRC = {
  kazi: { title: 'Koçhan ve Meral 2015 — Kyzikos\'ta yapılan kazı ve sondajlar (DergiPark)', url: 'https://dergipark.org.tr/tr/pub/ataunigsed/issue/45076/562991' },
  env: { title: 'Kültür Envanteri — Kyzikos Hadrian Tapınağı', url: 'https://kulturenvanteri.com/en/asset/kyzikos-hadrian-tapinagi' },
  amfi: { title: 'Kültür Envanteri — Kyzikos Amfitiyatro', url: 'https://kulturenvanteri.com/en/asset/kyzikos-amfitiyatro' },
  fh: { title: 'Following Hadrian — Cyzicus', url: 'https://followinghadrianphotography.com/2024/02/25/cyzicus/' },
  baslik: { title: 'Yapı — Kyzikos\'ta bulunan sütun başlığı', url: 'https://www.yapi.com.tr/haberler/kyzikostan-bir-dunya-harikasi-daha-cikti_112979.html' },
};
const mk = (id: string, name: string, kicker: string, at: V2, up: number, text: string, source: Source, reach = 4.6, m: V2 = at): Spot => ({ id, name, kicker, at, reach, text, source, mark: [m[0], groundY(at[0], at[1]) + up, m[1]] });
export const SPOTS: Spot[] = [
  mk('hoyuk', 'Höyüğe dönüşen tapınak', 'Hadrian Tapınağı', [72, 20], 2.4, 'Önündeki çalılı tepe, Hadrian adına yapılan dev tapınağın kalıntısıdır. Kazıda güney uzun kenarı 116,23 metre ölçüldü. Bugün ayakta tek bir sütun yok; geriye temel, tonozlu galeriler ve kırık mermerler kaldı.', SRC.kazi, 5),
  mk('baslik', 'Yirmi tonluk başlık', 'Hadrian Tapınağı', [68.6, 9.6], 3.4, 'Bu Korinth başlığı 2013 kazısında bulundu: 2,5 metre yüksek, 1,9 metre çapında ve yaklaşık 20 ton. Akantus yapraklarının aşağı sarktığına bak: başlık ters duruyor.', SRC.baslik, 4.4, [66, 9]),
  mk('basamak', 'Basamaklar ve havalandırma', 'Hadrian Tapınağı', [VENTS[9], 1.6], 2.6, 'Tapınağa her yandan basamaklarla çıkılırdı. Mermer kaplama gitti, altındaki taş dolgu kaldı. Beşinci basamaktaki 15 boşluk, hemen arkadaki galeriye hava verir. Kazı ekibi, sütunların bu boşlukların üstüne geldiğini düşünüyor.', SRC.kazi),
  mk('aslan', 'Aslan başlı çörten', 'Mermer parçalar', [37, 6.2], 2.4, 'Çatının kenarındaki oluklarda yağmur suyu aslan ağızlarından akardı. Çevredeki bloklarda yumurta dizisi ve boncuk kuşağı görülür. Mermer, karşıdaki Marmara Adası\'nın gri damarlı taşıdır.', SRC.fh, 4, [37, 8.6]),
  mk('galeri', 'Tonozlu galeri', 'Tapınağın altı', [20, -7.8], 2.1, 'Tapınak, doğu–batı yönünde uzanan yedi tonozlu galerinin üstüne oturuyordu; bazıları birbirine bağlanır. Asıl kutsal oda bu galerilerin üstündeydi. Soldaki deliklerden giren ışık, basamaklardaki havalandırma boşluklarından gelir.', SRC.kazi),
  mk('kirec', 'Kireç kuyusu', 'Yıkım', [71.4, -31], 1.9, 'Tapınağın mermerleri bu kuyularda yakılıp kireç yapıldı. Kuyunun çapı 3,30, derinliği 2,50 metre. Kazı ekibine göre tapınak 20. yüzyılın ortasına kadar tahrip edildi.', SRC.kazi, 4.4, [74, -33]),
  mk('tepe', 'Kutsal odanın yeri', 'Höyüğün üstü', [-6, -38], 2.4, 'Tapınağın kutsal odası buradaydı. 167 dolayında hatip Aristeides, tapınağın dağların yerine geçtiğini ve gemicilere yol gösterdiğini söyledi. Ankonalı Cyriacus 1431\'de geldiğinde 31 sütun hâlâ ayaktaydı.', SRC.env, 5.5),
  mk('amfi', 'Kaleler: amfiteatrın ayakları', 'Amfiteatr', [AMFI.c[0] + 3, AMFI.c[1] + 95], 2.6, 'Köylülerin "Kaleler" dediği bu yüksek ayaklar, 155 × 180 metrelik amfiteatrdan kaldı. Doğu ve batı oturma yerleri yamaca yaslanırdı; vadinin açık uçlarını ise bu ayaklar ve tonozlar taşırdı.', SRC.amfi, 7),
  mk('dere', 'Arenadan geçen dere', 'Amfiteatr', [AMFI.c[0] + 4, AMFI.c[1] + 2], 2.4, 'Kleite Deresi arenanın ortasından akar. Araştırmacılar, derenin tutulup arenanın suyla doldurulduğunu ve burada deniz savaşı gösterileri yapıldığını düşünüyor. Bu bir yorumdur, kesin kanıtı yok.', SRC.fh, 7),
];
export const START: { at: V2; yaw: number } = { at: [84, 34], yaw: 0.85 };
export const AMFI_START: { at: V2; yaw: number } = { at: [AMFI.c[0] - 26, AMFI.c[1] + 128], yaw: -0.28 };
export function nearestSpot(x: number, z: number): Spot | null { let best: Spot | null = null, bd = Infinity; for (const s of SPOTS) { const d = Math.hypot(s.at[0] - x, s.at[1] - z); if (d < s.reach && d < bd) { bd = d; best = s; } } return best; }
