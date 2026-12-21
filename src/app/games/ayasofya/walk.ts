/**
 * Ayasofya — serbest yürüyüş modeli (saf; test edilir): iki kat (zemin, güney ve kuzey galeri), yürünebilir alan, engeller, rampa kapısı,
 * rehber turu (kurgusal sanat tarihçisi Elif Hoca), incelenebilir noktalar ve arka plan figürleri.
 *
 * Zemin katı tek parça bir alandır: avlu (batı) → batı cephesindeki kapı → narteks → İmparator Kapısı → kubbe altı (orta mekân:
 * dikdörtgen + doğu/batı yarım daireleri) → apsis. Yan nefler orta mekâna sütun aralarından açılır. Galeri ayrı bir kattır;
 * narteksin güney ve kuzey ucundaki rampa kapılarından ekran kararıp geçilir (rampa çizilmez, ölçüleri kısaltılmış bir kurgudur).
 * Koordinatlar hagia.ts ile aynıdır: +x doğu (apsis), +z güney, metre.
 */
import { APSE, AISLE_Z, MAHFILS, EXEDRA_A, EXEDRA_GAP, GALLERY_Y, INTERIOR_DISCS, MINBAR, MIHRAB, NARTHEX, NAVE_X, PIERS, narthexVaultY, POIS, R, columns, inLibrary, inLodge, type Poi, type V3 } from './hagia';
import { MINBAR_LEN } from './ottoman';
import { makeNav, type Nav, type V2 } from '../shared/nav';
export type { V2 };

export type Level = 'zemin' | 'galeri';
export const LEVEL_Y: Record<Level, number> = { zemin: 0, galeri: GALLERY_Y };
const BODY = 0.35;

/* ---------- dış mekân ---------- */
export const YARD = { x0: -123, x1: -58, z: 56 } as const;              // avlu sınırı
export const FACADE_X = NARTHEX.x0 - 0.5;                             // batı cephesi duvar ekseni (kalınlık 1)
export const DOOR_HALF = 1.9;                                        // cephe ve İmparator Kapısı açıklığı yarı genişliği
/** Cephe kapısı binanın ana ekseninde (İmparator Kapısı ile aynı hizada). Modelde 1,6 m kuzeydeydi, model düzeltildi */
export const FACADE_DOOR_Z = 0;
/** Modeldeki cephe geçitleri: orta kapı ve iki yan kapı; her biri z ±1,3, yükseklik 4 m (model bu ölçüde delindi) */
export const FACADE_DOOR = { half: 1.3, h: 4, z: [-6.3, FACADE_DOOR_Z, 6.5] } as const;
/** Dış modelin cephe önündeki dört payandası: x aralığı ve z aralıkları */
export const FACADE_BUTTRESS = { x0: -61.5, x1: -57.4, z: [[-10.2, -8.6], [-4, -2.4], [2.4, 4], [9, 10.6]] as [number, number][] };
/** Şadırvan: dış modeldeki sekizgen köşk (avlunun güneybatısı) */
export const SADIRVAN = { x: -63, z: 46, r: 5 } as const;
export interface Tree { x: number; z: number; kind: 'servi' | 'cinar'; s: number }
let TREES_CACHE: Tree[] | null = null;
export function yardTrees(): Tree[] {
  if (TREES_CACHE) return TREES_CACHE;
  let sd = 31; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); const out: Tree[] = [];
  for (let x = -115; x <= -69; x += 7.5) for (const z of [-9, 9]) out.push({ x, z, kind: 'servi', s: 0.9 + r() * 0.25 });   // yolun iki yanında servi sırası
  let g = 0;
  while (out.length < 40 && g++ < 3000) {
    const x = -119 + r() * 54, z = (r() < 0.5 ? -1 : 1) * (14 + r() * 40), kind = r() < 0.5 ? 'servi' : 'cinar';
    if (Math.hypot(x - SADIRVAN.x, z - SADIRVAN.z) < 9 || x > -67 || out.some((t) => Math.hypot(t.x - x, t.z - z) < (kind === 'cinar' ? 7 : 3.5))) continue;
    out.push({ x, z, kind, s: kind === 'cinar' ? 0.85 + r() * 0.4 : 0.85 + r() * 0.35 });
  }
  return (TREES_CACHE = out);
}

/* ---------- iç mekân engelleri ---------- */
const GROUND_COLS = columns().filter((c) => c.pos[1] === 0), GALLERY_COLS = columns().filter((c) => c.pos[1] === GALLERY_Y);
/** Minber: basamakları kıbleye dönük uzun bir kapsül olarak engel */
const MINBAR_DIR: V2 = [Math.sin(-Math.PI / 2 - 0.22), Math.cos(-Math.PI / 2 - 0.22)];
function segDist(x: number, z: number, a: V2, b: V2) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
const MINBAR_SEG: [V2, V2] = [[MINBAR[0] - MINBAR_DIR[0] * MINBAR_LEN.back, MINBAR[2] - MINBAR_DIR[1] * MINBAR_LEN.back], [MINBAR[0] + MINBAR_DIR[0] * MINBAR_LEN.front, MINBAR[2] + MINBAR_DIR[1] * MINBAR_LEN.front]];

/** Yapısal sınırlar (duvarlar); `pad` kadar içeride kalır. Sütun gibi küçük engeller burada yoktur (kamera için de kullanılır). */
export function structural(level: Level, x: number, z: number, pad: number): boolean {
  if (level === 'galeri') return Math.abs(z) > R + 0.55 + pad && Math.abs(z) < AISLE_Z - 0.5 - pad && Math.abs(x) < NAVE_X - 0.5 - pad;   // güney ve kuzey galeri (batı galerisi modelde yok)
  // kapılı iki duvar: batı cephesi (x −43…−42) ve narteks–nef duvarı (x −33,05…−30,95); kalınlık + pad içinde yalnızca kapı açıklığı
  if (Math.abs(x - FACADE_X) < 0.5 + pad) return FACADE_DOOR.z.some((c) => Math.abs(z - c) < FACADE_DOOR.half - pad);
  if (Math.abs(x - NARTHEX.mid) < 0.5 + pad || Math.abs(x - (NARTHEX.x1 + 1)) < 1.05 + pad) return Math.abs(z) < DOOR_HALF - pad;
  if (x < FACADE_X) return x > YARD.x0 + pad && Math.abs(z) < YARD.z - pad;                                         // avlu
  if (x < NARTHEX.x1 + 1) return Math.abs(z) < 27.6 - pad;                                                         // narteks
  // ana mekân: dış dikdörtgen + apsis
  if (x > NAVE_X - 0.5 - pad) {   // apsis (doğu ucu)
    if (Math.abs(z) > APSE.r - 0.5 - pad) return false;
    return Math.hypot(x - APSE.cx, z) < APSE.r - 0.5 - pad && !(x > MIHRAB[0] - 1 - pad && Math.abs(z - MIHRAB[2]) < 1.9 + pad);
  }
  if (Math.abs(z) > AISLE_Z - 0.5 - pad) return false;
  // doğu ve batı yarım daire duvarları (kapı ve apsis açıklıkları boş)
  if (Math.abs(z) < R) for (const sx of [-1, 1]) {
    const dx = x - sx * R; if (sx * dx <= 0) continue;
    const d = Math.hypot(dx, z), gap = sx < 0 ? DOOR_HALF : APSE.r;
    const inExedra = Math.abs(Math.abs(Math.atan2(z, sx * dx)) - EXEDRA_A) < EXEDRA_GAP - (0.5 + pad) / R;   // eksedra açıklığı: duvar yok
    if (Math.abs(d - R) < 0.5 + pad && Math.abs(z) > gap - pad && !inExedra) return false;
  }
  // dört büyük ayak (7 × 6 m)
  if (PIERS.some((p) => Math.abs(x - p[0]) < 3.5 + pad && Math.abs(z - p[2]) < 3 + pad)) return false;
  return true;
}
export function walkable(level: Level, x: number, z: number): boolean {
  if (!structural(level, x, z, BODY)) return false;
  if (level === 'galeri') return !GALLERY_COLS.some((c) => Math.hypot(x - c.pos[0], z - c.pos[2]) < c.r + BODY);
  if (x < FACADE_X - 0.5) {
    if (Math.hypot(x - SADIRVAN.x, z - SADIRVAN.z) < SADIRVAN.r + BODY) return false;
    if (x > FACADE_BUTTRESS.x0 - BODY && FACADE_BUTTRESS.z.some(([a, b]) => z > a - BODY && z < b + BODY)) return false;
    return !yardTrees().some((t) => Math.hypot(x - t.x, z - t.z) < (t.kind === 'cinar' ? 0.7 : 0.45) + BODY);
  }
  if (GROUND_COLS.some((c) => Math.hypot(x - c.pos[0], z - c.pos[2]) < c.r + BODY)) return false;
  if (MAHFILS.some((m) => { const dx = x - m.c[0], dz = z - m.c[1], c = Math.cos(m.rot), s = Math.sin(m.rot), lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < m.w / 2 + BODY && Math.abs(lz) < m.d / 2 + BODY; })) return false;
  // v17 iç ayrıntılar: Bergama küpleri, terleyen sütun, hünkâr mahfili, I. Mahmud kütüphanesi
  if (INTERIOR_DISCS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r + BODY) || inLodge(x, z, BODY) || inLibrary(x, z, BODY)) return false;
  return segDist(x, z, ...MINBAR_SEG) > 0.85 + BODY;
}
export const camClear = (level: Level, x: number, z: number) => structural(level, x, z, 0.15) || (level === 'zemin' && x < FACADE_X - 0.5 && x > YARD.x0 - 20 && Math.abs(z) < YARD.z + 20);
const NARTHEX_CAM_MIN = 6.4;
/** Kamera tavanı: yan nefler galeri döşemesinin altında, narteks alçak, orta mekân çok yüksek */
export function ceiling(level: Level, x: number, z: number): number {
  if (level === 'galeri') return 23.6;
  if (x < FACADE_X - 0.5) return 80;
  if (x < NARTHEX.x1) return Math.max(NARTHEX_CAM_MIN, narthexVaultY(x, z) - 0.9);   // tonozun altında kalır
  return Math.abs(z) > R + 0.6 ? GALLERY_Y - 0.7 : 40;
}
const navs = new Map<Level, Nav>();
const nav = (l: Level) => { let n = navs.get(l); if (!n) { n = makeNav({ walkable: (x, z) => walkable(l, x, z), bounds: l === 'galeri' ? { x0: -31, x1: 31, z0: -30, z1: 30, cell: 0.5 } : { x0: -108, x1: 36, z0: -56, z1: 56, cell: 0.75 } }); navs.set(l, n); } return n; };
export const slide = (l: Level, p: V2, dx: number, dz: number) => nav(l).slide(p, dx, dz);
export const guideStep = (l: Level, p: V2, goal: V2, dt: number, speed: number) => nav(l).step(p, goal, dt, speed);
export const clearLine = (l: Level, a: V2, b: V2) => nav(l).clearLine(a, b);

/* ---------- rampa (kat geçişi) ---------- */
export interface Door { id: string; level: Level; at: V2; r: number; to: Level; spawn: V2; yaw: number; label: string; wait: V2 }
// yaw: 0 = −z (kuzey), π/2 = −x (batı), π = +z (güney), −π/2 = +x (doğu)
export const DOORS: Door[] = [
  { id: 'rampa-cik', level: 'zemin', at: [-40.4, 25.6], r: 1.7, to: 'galeri', spawn: [-27, 22], yaw: -Math.PI / 2, label: 'Rampadan üst galeriye çık', wait: [-38.6, 23.4] },
  { id: 'rampa-in', level: 'galeri', at: [-30, 22.5], r: 1.3, to: 'zemin', spawn: [-38.4, 22.4], yaw: 0, label: 'Rampadan zemine in', wait: [-27.6, 20.6] },
  // kuzey galeri: narteksin kuzey ucundan (rehber turu güneydekini kullanır; liste sırası önemli)
  { id: 'rampa-cik-k', level: 'zemin', at: [-40.4, -25.6], r: 1.7, to: 'galeri', spawn: [-27, -22], yaw: -Math.PI / 2, label: 'Rampadan kuzey galeriye çık', wait: [-38.6, -23.4] },
  { id: 'rampa-in-k', level: 'galeri', at: [-30, -22.5], r: 1.3, to: 'zemin', spawn: [-38.4, -22.4], yaw: Math.PI, label: 'Rampadan zemine in', wait: [-27.6, -20.6] },
];
export const nearestDoor = (l: Level, x: number, z: number) => DOORS.find((d) => d.level === l && Math.hypot(d.at[0] - x, d.at[1] - z) < d.r) ?? null;
export const START: { level: Level; at: V2; yaw: number } = { level: 'zemin', at: [-112, 0], yaw: -Math.PI / 2 };   // düz yürüyünce cephe kapısı, ara duvar ve İmparator Kapısı tek eksende

/* ---------- incelenebilir noktalar (hagia.ts POIS) ---------- */
export const poiLevel = (p: Poi): Level => (p.rail === 'galeri' ? 'galeri' : 'zemin');
/** Yatay erişim yarıçapı: yüksekteki hedefler (kubbe, apsis mozaiği, levhalar) uzaktan, alçaktakiler yakından incelenir */
export const poiReach = (p: Poi) => (p.id === 'kubbe' ? 13 : p.pos[1] - LEVEL_Y[poiLevel(p)] > 10 ? 10 : 4.5 + p.radius);
export function nearestPoi(l: Level, x: number, z: number): Poi | null {
  let best: Poi | null = null, bs = Infinity;
  for (const p of POIS) { if (poiLevel(p) !== l) continue; const d = Math.hypot(p.pos[0] - x, p.pos[2] - z) / poiReach(p); if (d < 1 && d < bs) { bs = d; best = p; } }
  return best;
}

/* ---------- rehber turu: Elif Hoca (kurgusal sanat tarihçisi) ---------- */
export const GUIDE = { name: 'Elif Hoca', role: 'sanat tarihçisi (kurgusal rehber)' } as const;
/** skipOn: oyuncu zaten bu kattaysa durak atlanır (geçiş durakları için) */
export interface Stop { id: string; level: Level; at: V2; look: V3; lines: string[]; skipOn?: Level }
export const TOUR: Stop[] = [
  { id: 'avlu', level: 'zemin', at: [-108, 3], look: [-57, 30, 0], lines: ['Hoş geldin! Ben Elif, sanat tarihçisiyim. Bugün Ayasofya’yı birlikte gezeceğiz.', 'Yapı 537’de, Bizans imparatoru I. Justinianus döneminde tamamlandı. Önce cepheye yürüyelim; giriş batıdan.'] },
  { id: 'narteks', level: 'zemin', at: [-38, 3], look: [-31.5, 4.2, 0], lines: ['Burası narteks: alçak tavanlı, loş bir giriş holü. Karşıdaki orta kapı İmparator Kapısı; yalnızca imparatora ayrılmıştı.', 'İçeri girince gözlerin bir an kamaşabilir, ışık birden artar. Gel.'] },
  { id: 'kubbe', level: 'zemin', at: [-3, 3.5], look: [0, 48, 0], lines: ['Yukarı bak! Kubbenin tepesi yerden yaklaşık 55 metre yüksekte; çapı 31 metreyi aşıyor.', 'Eteğindeki 40 pencere kubbeyi havada asılıymış gibi gösterir. İlk kubbe 558’deki depremden sonra çöktü; yenisi 562’de daha dik yapıldı.'] },
  { id: 'ayak', level: 'zemin', at: [6, -10.5], look: [10.5, 33, -10.5], lines: ['Kubbe dört büyük ayağa oturur. Köşelerdeki küresel üçgenlere pandantif denir.', 'Pandantifler yuvarlak kubbeyi kare plana bağlar; bu ölçekte ilk kez burada kullanıldı.'] },
  { id: 'omphalion', level: 'zemin', at: [6.2, 5.2], look: [9, 0, 8.5], lines: ['Yerdeki renkli mermer dairelere omphalion denir.', 'Bizans imparatorlarının taç giyme töreninde burada durduğu kabul edilir.'] },
  { id: 'sutunlar', level: 'zemin', at: [-6.2, 12.2], look: [-3.1, 5, R], lines: ['Yandaki yeşil sütunlar Tesalya mermerinden. Köşe nişlerindeki mor sütunlar ise porfir.', 'Porfir Mısır’dan getirilirdi ve imparatorlukla özdeşleşmiş bir taştı.'] },
  { id: 'mihrap', level: 'zemin', at: [25.6, 1.4], look: [34.4, 23, 0], lines: ['Apsis yarım kubbesinde Meryem ve Çocuk İsa mozaiği var; 9. yüzyıldan.', 'Altındaki mihrap Osmanlı döneminde eklendi ve biraz güneye kayık: yapı güneydoğuya, kıble Mekke’ye bakar. Sağdaki mermer minber de Osmanlı eklemesi.'] },
  { id: 'rampa', level: 'zemin', at: [-38.4, 20.5], look: [-40.4, 3, 25.6], skipOn: 'galeri', lines: ['Üst galeriye buradan çıkılır. Galeri geleneksel olarak imparatoriçe ve maiyetine ayrılmıştı.', 'Mozaiklerin en ünlüleri yukarıda. Rampa kapısından geç, ben arkandayım.'] },
  { id: 'deisis', level: 'galeri', at: [-14, 25.6], look: [-14, GALLERY_Y + 2.7, 29.8], lines: ['Deisis mozaiği: ortada İsa, yanlarında Meryem ve Vaftizci Yahya.', 'Çoğu uzmana göre 1261’den sonra yapıldı. Panonun alt bölümü günümüze ulaşmamış.'] },
  { id: 'panolar', level: 'galeri', at: [26, 22], look: [30.8, GALLERY_Y + 2.7, 22.5], lines: ['Doğu duvarında iki imparatorluk panosu var: Zoe ve Komnenos mozaikleri. Zoe panosunda imparatorun yüzü sonradan değiştirilmiş.', 'Turumuz burada bitiyor. Dilediğin gibi dolaş; parlayan düğmelerle her şeyi inceleyebilirsin.'] },
];
export const STOP_RADIUS = 4.5;
export function guideGoal(l: Level, i: number): { at: V2; door: Door | null } {
  const st = TOUR[Math.min(i, TOUR.length - 1)];
  if (st.level === l) return { at: st.at, door: null };
  const d = DOORS.find((x) => x.level === l)!;
  return { at: d.wait, door: d };
}

/* ---------- arka plan figürleri ---------- */
export type Role = 'ziyaretci' | 'gorevli' | 'imam';
/** act: 'gaze' esere uzanıp bakar, 'photo' telefonla çeker (target: baktığı nokta); group: birlikte yürür; minTier: o kademeden itibaren görünür */
export interface Extra { id: string; level: Level; role: Role; at: V2; yaw: number; path?: V2[]; talk?: boolean; minTier?: 'medium' | 'high'; act?: 'gaze' | 'photo'; target?: V3; group?: string }
export const EXTRAS: Extra[] = [
  { id: 'a1', level: 'zemin', role: 'ziyaretci', at: [-95, -2], yaw: -Math.PI / 2, path: [[-119, -2.2], [-65, -2.2], [-65, 2.2], [-119, 2.2]] },
  { id: 'a2', level: 'zemin', role: 'ziyaretci', at: [-85, -24], yaw: 0.5, talk: true },
  { id: 'a3', level: 'zemin', role: 'ziyaretci', at: [-86.2, -22.8], yaw: -2.4, minTier: 'medium' },
  { id: 'a4', level: 'zemin', role: 'ziyaretci', at: [-71, 14], yaw: -2.6, talk: true, minTier: 'medium' },
  { id: 'a5', level: 'zemin', role: 'gorevli', at: [-53, -3.2], yaw: Math.PI / 2 },
  { id: 'n1', level: 'zemin', role: 'ziyaretci', at: [-37, -12], yaw: Math.PI, path: [[-37, -20], [-37, -6], [-35.5, -6], [-35.5, -20]], minTier: 'medium' },
  { id: 'i1', level: 'zemin', role: 'ziyaretci', at: [-12, -5], yaw: 0, path: [[-20, -5], [12, -5], [12, -1], [-20, -1]] },
  { id: 'i2', level: 'zemin', role: 'ziyaretci', at: [3, 8], yaw: 2.8, talk: true },
  { id: 'i3', level: 'zemin', role: 'ziyaretci', at: [4.2, 9.2], yaw: -0.6 },
  { id: 'i4', level: 'zemin', role: 'ziyaretci', at: [-14, 7], yaw: 0.2, minTier: 'medium' },
  { id: 'i5', level: 'zemin', role: 'ziyaretci', at: [10, 22], yaw: -Math.PI / 2, path: [[-24, 24], [8, 24], [8, 26], [-24, 26]], minTier: 'medium' },
  { id: 'i6', level: 'zemin', role: 'imam', at: [30.5, -2.6], yaw: Math.PI / 2 },
  { id: 'i7', level: 'zemin', role: 'gorevli', at: [-27.5, 4], yaw: -Math.PI / 2 },
  { id: 'i8', level: 'zemin', role: 'ziyaretci', at: [16, -4], yaw: 1.2, talk: true, minTier: 'medium' },
  { id: 'g1', level: 'galeri', role: 'ziyaretci', at: [-10, 27.5], yaw: Math.PI, talk: true },
  { id: 'g2', level: 'galeri', role: 'ziyaretci', at: [6, 21], yaw: 0, path: [[-20, 21], [20, 21]], minTier: 'medium', group: 'galeri' },
  { id: 'g3', level: 'galeri', role: 'ziyaretci', at: [28.4, 24.6], yaw: -Math.PI / 2 },
  // v17: fotoğraf çeken, yukarı bakan ve grup halinde yürüyen ziyaretçiler (düşük kademede yalnızca minTier'siz olanlar)
  { id: 'a6', level: 'zemin', role: 'ziyaretci', at: [-105, -5.4], yaw: -Math.PI / 2, path: [[-117, -5.4], [-67, -5.4]], group: 'cift', minTier: 'medium' },
  { id: 'a7', level: 'zemin', role: 'ziyaretci', at: [-105, -4.4], yaw: -Math.PI / 2, path: [[-117, -4.4], [-67, -4.4]], group: 'cift', minTier: 'medium' },
  { id: 'a8', level: 'zemin', role: 'ziyaretci', at: [-91, 4.6], yaw: -Math.PI / 2, act: 'photo', target: [-57, 14, 0] },
  { id: 'a9', level: 'zemin', role: 'ziyaretci', at: [-73, 5.2], yaw: -1.3, act: 'gaze', target: [-20, 60, 0], minTier: 'medium' },
  { id: 'a10', level: 'zemin', role: 'ziyaretci', at: [-76, 38], yaw: -Math.PI / 2, path: [[-82, 38], [-70, 38], [-70, 50], [-82, 50]], group: 'aile' },
  { id: 'a11', level: 'zemin', role: 'ziyaretci', at: [-77.2, 38], yaw: -Math.PI / 2, path: [[-82, 38], [-70, 38], [-70, 50], [-82, 50]], group: 'aile', minTier: 'medium' },
  { id: 'a12', level: 'zemin', role: 'ziyaretci', at: [-78.4, 38], yaw: -Math.PI / 2, path: [[-82, 38], [-70, 38], [-70, 50], [-82, 50]], group: 'aile', minTier: 'high' },
  { id: 'a13', level: 'zemin', role: 'ziyaretci', at: [-103, 20], yaw: -1.24, act: 'photo', target: [-45, 30, 0], minTier: 'high' },
  { id: 'n2', level: 'zemin', role: 'ziyaretci', at: [-35.6, 3.8], yaw: -Math.PI / 2, act: 'gaze', target: [-31.5, 6.5, 0], minTier: 'medium' },
  { id: 'n3', level: 'zemin', role: 'ziyaretci', at: [-37, 12], yaw: Math.PI, path: [[-37, 8], [-37, 18]], minTier: 'high' },
  { id: 'i9', level: 'zemin', role: 'ziyaretci', at: [-10, -7], yaw: -Math.PI / 2, act: 'photo', target: [34, 18, 0], minTier: 'medium' },
  { id: 'i10', level: 'zemin', role: 'ziyaretci', at: [-1, -4], yaw: -Math.PI / 2, act: 'gaze', target: [0, 50, 0] },
  { id: 'i11', level: 'zemin', role: 'ziyaretci', at: [0.4, -2.8], yaw: 2.5, act: 'gaze', target: [0, 50, 0], minTier: 'medium' },
  { id: 'i12', level: 'zemin', role: 'ziyaretci', at: [-10, -10.8], yaw: -Math.PI / 2, path: [[-18, -10.8], [2, -10.8], [2, -13.2], [-15.5, -13.2]], group: 'tur', act: 'gaze', target: [0, 30, 0] },
  { id: 'i13', level: 'zemin', role: 'ziyaretci', at: [-11.2, -10.8], yaw: -Math.PI / 2, path: [[-18, -10.8], [2, -10.8], [2, -13.2], [-15.5, -13.2]], group: 'tur', minTier: 'medium' },
  { id: 'i14', level: 'zemin', role: 'ziyaretci', at: [-12.4, -10.8], yaw: -Math.PI / 2, path: [[-18, -10.8], [2, -10.8], [2, -13.2], [-15.5, -13.2]], group: 'tur', act: 'photo', target: [0, 20, 0], minTier: 'high' },
  { id: 'i15', level: 'zemin', role: 'ziyaretci', at: [22, -5], yaw: -1.4, act: 'photo', target: [34.4, 20, 0], minTier: 'medium' },
  { id: 'i16', level: 'zemin', role: 'ziyaretci', at: [-8, -24], yaw: -Math.PI / 2, path: [[-24, -24], [8, -24], [8, -26], [-24, -26]], minTier: 'high' },
  { id: 'g4', level: 'galeri', role: 'ziyaretci', at: [-16.5, 24], yaw: Math.PI, act: 'photo', target: [-14, GALLERY_Y + 2.7, 29.8], minTier: 'medium' },
  { id: 'g5', level: 'galeri', role: 'ziyaretci', at: [2, 17.2], yaw: 0, act: 'gaze', target: [0, 45, 0], minTier: 'medium' },
  { id: 'g6', level: 'galeri', role: 'ziyaretci', at: [6, 22], yaw: 0, path: [[-20, 22], [20, 22]], group: 'galeri', minTier: 'high' },
];
/** Ses ve pozlama bölgesi için 3B göz konumu */
export const eye3 = (l: Level, x: number, z: number): V3 => [x, LEVEL_Y[l] + 1.68, z];
