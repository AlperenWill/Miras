/**
 * Zeugma Mozaik Müzesi — yerleşim, yürüme ve duraklar (saf veri; tests/zeugma.test.ts).
 * Ölçek metre: x kuzey, z doğu (giriş cephesi), y yukarı. Bina ayak izi OpenStreetMap'ten, iç düzen müzenin yayımladığı kat planından okundu (docs/ZEUGMA.md).
 * Üç düzey var: alt kat (hamam mozaikleri), giriş katı (villalar), üst kat (karanlık oda). Yürüme bu yüzden (x, z) yanında y'yi de izler.
 */
export type V2 = [number, number];
export type V3 = [number, number, number];
export const ALT = -4.2, UST = 5, TAVAN = 9.6, CATI = 11;
export interface Rect { x0: number; x1: number; z0: number; z1: number }
const R = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });
export const BINA = R(-58.2, 58.2, -16.8, 16.8);
/** Verev güney ucu: arka köşeden ön cepheye */
export const VEREV: [V2, V2] = [[-58.2, -16.8], [-34.5, 16.8]];
export const KAPI = { c: -22, w: 6, h: 3.4 };
export const PENCERE = [-12.7, -4.2, 4.3, 12.8, 21.3, 29.8];

/* ---------- döşemeler ---------- */
export interface Doseme extends Rect { y: number }
const D = (x0: number, x1: number, z0: number, z1: number, y: number): Doseme => ({ x0, x1, z0, z1, y });
export const MARS_PLAT = D(-7, -3, 4.6, 8.6, 0), SAHANLIK = D(13.8, 16, 4.6, 7.2, 0);
export const DOSEMELER: Doseme[] = [
  D(-17, 29.5, 4.6, 16.4, ALT), D(29.5, 34, 8.5, 16.4, ALT),
  D(-31.4, -17, -16.6, 16.8, 0), D(-17, 58, -16.6, 4.6, 0), D(29.5, 34, 4.6, 8.5, 0), D(34, 49.5, 4.6, 16.4, 0), MARS_PLAT, SAHANLIK,
  D(-42, -8.5, -16.6, 4.6, UST), D(-33.5, -17, 4.6, 16.4, UST), D(-8.5, 24.7, -0.25, 4.6, UST), D(24.7, 58, -16.6, 4.6, UST), D(29.5, 49.5, 4.6, 16.4, UST),
];
export const AVLU = D(-50, 50, 16.8, 43, 0);
/** Cam yürüme yolları (zemin mozaiklerinin yanında, hafif yükseltilmiş) */
export const CAMYOL: Doseme[] = [D(36.6, 47.4, -6.7, -5.1, 0.28), D(36.6, 38.2, -14, -6.7, 0.28), D(-31, -21, -8.8, -7.2, UST + 0.3)];
export interface Merdiven extends Rect { a: number; b: number }
export const MERDIVEN: Merdiven[] = [{ x0: 16, x1: 29.5, z0: 4.6, z1: 7.2, a: ALT, b: 0 }, { x0: 16, x1: 29.5, z0: 4.6, z1: 7.2, a: 0, b: UST }];
const icte = (r: Rect, x: number, z: number, p = 0) => x >= r.x0 - p && x <= r.x1 + p && z >= r.z0 - p && z <= r.z1 + p;

/* ---------- duvarlar ---------- */
export interface Duvar { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number; t: number; k: 'ic' | 'kara' | 'antik' | 'yok' }
const W = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, k: Duvar['k'] = 'ic', t = 0.25): Duvar => ({ x0, z0, x1, z1, y0, y1, t, k });
const U1 = UST + 3.6;
export const DUVARLAR: Duvar[] = [
  // iç bölmeler
  W(-31.4, -16.6, -31.4, 16.6, 0, UST), W(-42, -16.6, -42, 4.6, UST, TAVAN), W(-42, 4.6, -33.5, 4.6, UST, TAVAN), W(-33.5, 4.6, -33.5, 16.4, UST, TAVAN),
  W(33.5, -16.6, 33.5, -8.7, 0, UST), W(46, 1.8, 46, 16.4, 0, UST), W(49.5, 0, 49.5, 16.4, 0, UST), W(49.5, 0, 58, 0, 0, UST), W(49.5, 4.6, 49.5, 16.4, UST, TAVAN), W(49.5, 4.6, 58, 4.6, UST, TAVAN),
  // alt katın çevresi
  W(-17, 4.6, 29.5, 4.6, ALT, -0.02), W(-17, 4.6, -17, 16.4, ALT, -0.02), W(29.5, 4.6, 29.5, 8.5, ALT, -0.4, 'ic', 0.1), W(29.5, 8.5, 34, 8.5, ALT, -0.02), W(34, 8.5, 34, 16.4, ALT, -0.02), W(-17, 16.5, 34, 16.5, ALT, 0.5),
  // karanlık oda ve labirent (üst kat)
  W(50, -6.6, 50, -1.8, UST, U1, 'kara', 0.16), W(51.6, -5.1, 51.6, -1.8, UST, U1, 'kara', 0.16), W(53.3, -6.6, 53.3, -3.4, UST, U1, 'kara', 0.16), W(55, -5, 55, -1.8, UST, U1, 'kara', 0.16), W(51.6, -1.8, 58, -1.8, UST, U1, 'kara', 0.16),
  W(50, -6.6, 55.2, -6.6, UST, U1, 'kara', 0.16), W(52.2, -16.6, 52.2, -6.6, UST, U1, 'kara', 0.16),
  // merdiven yanları (korkuluk; yalnız engel)
  W(16, 7.2, 29.5, 7.2, ALT, UST, 'yok', 0.1), W(16, 4.62, 29.5, 4.62, ALT, UST - 0.4, 'yok', 0.1),
  // antik duvarlar
  W(-6, -15.7, 3.9, -15.7, 0, 3.1, 'antik', 0.5), W(3.9, -15.7, 3.9, -12, 0, 2.9, 'antik', 0.5), W(-6, -15.7, -6, -13.6, 0, 1.3, 'antik', 0.5), W(-14, -13.4, -8.4, -13.4, 0, 0.75, 'antik', 0.45),
  W(-14.2, -1.9, -6.4, -1.9, 0, 0.55, 'antik', 0.45), W(24.9, -15.6, 24.9, -10.6, 0, 0.8, 'antik', 0.5), W(16.6, -9.3, 23, -9.3, 0, 0.5, 'antik', 0.45), W(26.4, -9.6, 31.6, -9.6, 0, 1.0, 'antik', 0.5),
  // alt katta hamam temelleri
  W(0.4, 15, 8.4, 15, ALT, ALT + 0.7, 'antik', 0.5), W(8.6, 9, 8.6, 15, ALT, ALT + 0.6, 'antik', 0.5),
];
/** Dolu bloklar: tesisat şaftı, asansör, kontrol masası */
export const BLOKLAR: (Rect & { y0: number; y1: number })[] = [
  { ...R(-20.2, -15.8, -16.6, -11.2), y0: 0, y1: TAVAN }, { ...R(-20.6, -17.2, 6.4, 11.4), y0: 0, y1: TAVAN },
];
export const MASA_GISE = R(-30.6, -28.4, 7.2, 10);
export const TURNIKE: V2[] = [[-26.4, 10.8], [-24.9, 10.8], [-23.4, 10.8], [-21.9, 10.8]];

/* ---------- eserler ---------- */
export type Resim = 'poseidon' | 'akhilleus' | 'kahvalti' | 'satyros' | 'avlu' | 'musalar' | 'firat' | 'dionysos' | 'europa' | 'okeanos' | 'aedikula' | 'eros' | 'cingene' | 'yildiz' | 'beyaz' | 'apsis' | 'metiochos' | 'theonoe' | 'fresk1' | 'fresk2' | 'parca' | 'oval';
/** Zemin mozaikleri: merkez, en (x), boy (z), taban kotu ve kaide yüksekliği */
export interface Zemin { r: Resim; x: number; z: number; w: number; d: number; y: number; h: number }
const Z = (r: Resim, x: number, z: number, w: number, d: number, y = 0, h = 0.1): Zemin => ({ r, x, z, w, d, y, h });
export const ZEMIN: Zemin[] = [
  Z('avlu', -11.2, -7.6, 5, 6.8), Z('akhilleus', -1, -6.8, 6, 5), Z('poseidon', 10.5, -11.2, 6.6, 4.6), Z('firat', 10.6, -3.9, 7, 3.2), Z('okeanos', 20.3, -13, 6.4, 3.5), Z('satyros', 20.3, -5.2, 5, 4.7), Z('kahvalti', 29, -5.6, 5.4, 3.8),
  Z('musalar', 42, -10.4, 7, 6.3), Z('beyaz', 4.4, 11.4, 5.4, 5.4, ALT, 0.45), Z('oval', -26, -8, 9, 6.5, UST),
];
/** Duvar panoları: merkez, en, boy, dönüş (0: +z'ye bakar), geriye yatma */
export interface Pano { r: Resim; x: number; y: number; z: number; w: number; h: number; ry: number; egim?: number }
const E = Math.PI / 2;
export const PANO: Pano[] = [
  { r: 'fresk1', x: -1.6, y: 1.62, z: -15.42, w: 5, h: 2.73, ry: 0 }, { r: 'fresk2', x: 3.5, y: 1.45, z: -13.8, w: 1.75, h: 2.53, ry: -E },
  { r: 'aedikula', x: 53.4, y: 2.2, z: -16.42, w: 2.3, h: 2.8, ry: 0 }, { r: 'theonoe', x: 57.82, y: 2.2, z: -9.5, w: 3.4, h: 2.6, ry: -E }, { r: 'parca', x: 57.82, y: 2.1, z: -4, w: 2.7, h: 2.4, ry: -E },
  { r: 'apsis', x: 8, y: ALT + 2, z: 4.8, w: 5, h: 2.53, ry: 0 }, { r: 'yildiz', x: -1, y: ALT + 2, z: 4.8, w: 2.4, h: 2.4, ry: 0 },
  { r: 'dionysos', x: 44.5, y: UST + 2.1, z: -16.42, w: 4.6, h: 3.05, ry: 0 }, { r: 'europa', x: 37.5, y: UST + 1.75, z: -16.05, w: 4.4, h: 3.1, ry: 0, egim: 0.16 },
  { r: 'metiochos', x: -13.5, y: UST + 2, z: -16.42, w: 3.6, h: 2.23, ry: 0 }, { r: 'yildiz', x: -41.82, y: UST + 2, z: -5, w: 2.6, h: 2.6, ry: E },
  { r: 'cingene', x: 55, y: UST + 1.75, z: -16.3, w: 2.3, h: 1.46, ry: 0 },
];
/** Çakıllı tepsi: küçük panolar */
export const TEPSI = { ...R(27.6, 33.4, -12.4, -7.2), y: UST, h: 0.45 };
/** Antik sütunlar: x, z, taban, boy, yiv */
export interface Sutun { x: number; z: number; y: number; h: number; r: number; tip: 'dor' | 'korint' | 'burgu' }
const S = (x: number, z: number, h: number, tip: Sutun['tip'] = 'dor', y = 0, r = 0.31): Sutun => ({ x, z, y, h, r, tip });
export const SUTUN: Sutun[] = [
  ...([[6, -14.5], [9, -14.5], [12, -14.5], [15, -14.5], [6, -11.2], [15, -11.2], [6, -7.9], [9, -7.9], [12, -7.9], [15, -7.9]] as V2[]).map(([x, z], i) => S(x, z, i % 4 === 1 ? 2.7 : 4.1, i % 3 === 0 ? 'korint' : 'dor')),
  S(-7.6, -4, 3.9, 'korint'), S(-7.6, -10.8, 3.9), S(24.9, -7.6, 3.2), S(32, -12, 3.6, 'korint'),
];
export const MARS = { x: -5, z: 10.4, kaide: ALT, ust: 0.15 };
/** Avludaki burgulu altı sütun */
export const AVLU_SUTUN: V2[] = [-10, -5.4, -0.8, 3.8, 8.4, 13].map((x) => [x, 27]);
export const TOGA: V2 = [-15.5, 28.5];
export const DEMETER: V2 = [35.3, -3.3];
export const SAKSI: V2[] = [[-34, 23], [-34, 33], [20, 23], [28, 23], [36, 23], [20, 34], [28, 34], [36, 34], [-42, 28]];
export const DIREK: V2[] = [-44, -30, -14, 2, 18, 34, 46].map((x) => [x, 38.5]);
/** Mavi gri taşıyıcı kolonlar (kare, 0,8 m) */
export const KOLON: V2[] = [[-8.6, 5.1], [0, 5.1], [8.6, 5.1], [-8.9, -0.7], [25.1, -0.7], [33.6, -0.7], [-25, -3], [-25, 5], [42, 3.2]];
/* onarım masası */
export const PANO_MASA = R(50.6, 52.8, -8.3, -6.1), RESTORE = { c: [51.7, -5.2] as V2, reach: 1.9, y: 0 };

/* ---------- yürüme ---------- */
interface Engel extends Rect { y0: number; y1: number }
const G = 0.3;
export const ENGELLER: Engel[] = [
  ...DUVARLAR.map((w) => ({ x0: Math.min(w.x0, w.x1) - w.t / 2, x1: Math.max(w.x0, w.x1) + w.t / 2, z0: Math.min(w.z0, w.z1) - w.t / 2, z1: Math.max(w.z0, w.z1) + w.t / 2, y0: w.y0, y1: w.y1 })),
  ...BLOKLAR, { ...MASA_GISE, y0: 0, y1: 1.1 }, ...TURNIKE.map(([x, z]) => ({ ...R(x - 0.12, x + 0.12, z - 0.6, z + 0.6), y0: 0, y1: 1 })),
  ...ZEMIN.map((m) => ({ ...R(m.x - m.w / 2, m.x + m.w / 2, m.z - m.d / 2, m.z + m.d / 2), y0: m.y, y1: m.y + (m.r === 'oval' ? 0.6 : 1) })),
  { ...TEPSI, y0: TEPSI.y, y1: TEPSI.y + 1 }, { ...PANO_MASA, y0: 0, y1: 1 }, { ...R(53, 57, -16.6, -14.3), y0: UST, y1: UST + 1 }, { ...R(35, 40, -16.6, -14.9), y0: UST, y1: UST + 1 },
  { ...R(BINA.x0, KAPI.c - KAPI.w / 2, 16.4, 17.1), y0: -5, y1: CATI }, { ...R(KAPI.c + KAPI.w / 2, BINA.x1, 16.4, 17.1), y0: -5, y1: CATI },
];
const DAIRE: { x: number; z: number; r: number; y0: number; y1: number }[] = [
  ...SUTUN.map((s) => ({ x: s.x, z: s.z, r: s.r + 0.1, y0: s.y, y1: s.y + 2 })), { x: MARS.x, z: MARS.z, r: 0.75, y0: ALT, y1: 2 }, ...AVLU_SUTUN.map(([x, z]) => ({ x, z, r: 0.45, y0: 0, y1: 4 })), { x: TOGA[0], z: TOGA[1], r: 0.95, y0: 0, y1: 4 },
  { x: DEMETER[0], z: DEMETER[1], r: 0.75, y0: 0, y1: 3 }, ...SAKSI.map(([x, z]) => ({ x, z, r: 1.1, y0: 0, y1: 3 })), ...DIREK.map(([x, z]) => ({ x, z, r: 0.25, y0: 0, y1: 5 })), ...KOLON.map(([x, z]) => ({ x, z, r: 0.5, y0: ALT, y1: TAVAN })),
];
/** (x,z)'deki yürünebilir yüzeylerden y'ye en yakını (basamak payı 0,6 m); yoksa null */
export function yer(x: number, z: number, y: number): number | null {
  let best: number | null = null; const dene = (h: number) => { if (Math.abs(h - y) <= 0.6 && (best === null || Math.abs(h - y) < Math.abs(best - y) || (h > best && h - best < 0.4))) best = h; };
  for (const d of DOSEMELER) if (icte(d, x, z)) dene(d.y);
  for (const d of CAMYOL) if (icte(d, x, z)) dene(d.y);
  for (const m of MERDIVEN) if (icte(m, x, z)) dene(m.a + ((m.b - m.a) * (x - m.x0)) / (m.x1 - m.x0));
  if (icte(AVLU, x, z)) dene(0);
  return best;
}
export function walkable(x: number, z: number, y: number): boolean {
  const h = yer(x, z, y); if (h === null) return false;
  if (icte(AVLU, x, z) && (x < AVLU.x0 + G || x > AVLU.x1 - G || z > AVLU.z1 - G)) return false;
  if (z < -16.6 + G || x > 58 - G) return false;
  for (const e of ENGELLER) if (e.y0 < h + 1.6 && e.y1 > h + 0.35 && icte(e, x, z, G)) return false;
  for (const c of DAIRE) if (c.y0 < h + 1.6 && c.y1 > h + 0.35 && Math.hypot(x - c.x, z - c.z) < c.r + G) return false;
  // boşluk kenarı: ayağın altında zemin bitiyorsa korkuluk durdurur
  for (const [a, b] of [[G, 0], [-G, 0], [0, G], [0, -G]]) if (yer(x + a, z + b, h) === null) return false;
  return true;
}
export function slide(p: V3, dx: number, dz: number): V3 {
  let [x, z, y] = [p[0], p[2], p[1]]; const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
  for (let i = 0; i < n; i++) { if (walkable(x + dx / n, z, y)) { x += dx / n; y = yer(x, z, y)!; } if (walkable(x, z + dz / n, y)) { z += dz / n; y = yer(x, z, y)!; } }
  return [x, y, z];
}
export type Kat = 'alt' | 'giris' | 'ust';
export const kat = (y: number): Kat => (y < -2 ? 'alt' : y > 2.5 ? 'ust' : 'giris');
export const KAT_AD: Record<Kat, string> = { alt: 'Alt kat', giris: 'Giriş katı', ust: 'Üst kat' };

/* ---------- bulmaca ---------- */
/** Eros ile Telete/Psykhe panosu: 3×3 parça, her biri 0–3 çeyrek dönük */
export const PUZZLE_START = [1, 3, 2, 2, 1, 3, 3, 2, 1];
export const rotateTile = (rot: number[], i: number) => rot.map((r, k) => (k === i ? (r + 1) % 4 : r));
export const solved = (rot: number[]) => rot.every((r) => r === 0);
export const movesLeft = (rot: number[]) => rot.reduce((a, r) => a + ((4 - r) % 4), 0);

/* ---------- duraklar ---------- */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; y: number; reach: number; text: string; source: Source; mark: V3 }
export const SRC = {
  egitim: { title: 'Müzede Tarih Dersi — Zeugma Mozaik Müzesi', url: 'https://muzedetarihdersi.com/zeugma-mozaik-muzesi/' },
  bes: { title: 'Türk Müzeleri — görülmesi gereken 5 eser', url: 'https://turkishmuseums.com/blog/detail/zeugma-mozaik-muzesi-nde-mutlaka-gormeniz-gereken-5-eser/10143/1' },
  wiki: { title: 'Wikipedia — Zeugma Mosaic Museum', url: 'https://en.wikipedia.org/wiki/Zeugma_Mosaic_Museum' },
  ktb: { title: 'Gaziantep Kültür ve Turizm Müdürlüğü', url: 'https://gaziantep.ktb.gov.tr/EN-200730/zeugma-mosaic-museum.html' },
  daily: { title: 'Daily Sabah, 2018', url: 'https://www.dailysabah.com/turkey/2018/12/08/iconic-gypsy-girl-welcomes-visitors-with-missing-pieces-retrieved-decades-later' },
  aa: { title: 'Anadolu Ajansı, 2026', url: 'https://www.aa.com.tr/tr/kultur/zeugmada-yaklasik-2-bin-yillik-mars-heykeline-seyir-platformu-yapildi/3847880' },
  commons: { title: 'Wikimedia Commons — Akhilleus mozaiği', url: 'https://commons.wikimedia.org/wiki/File:Achilles_Mosaic,_depicting_Achilles_(disguised_as_a_girl)_being_discovered_by_Odysseus_on_Skyros_island,_2nd-3rd_centuy_AD,_Zeugma_Mosaic_Museum,_Gaziantep,_Turkey_(52415744893).jpg' },
} satisfies Record<string, Source>;
const mk = (id: string, name: string, kicker: string, at: V2, y: number, mark: V3, reach: number, source: Source, text: string): Spot => ({ id, name, kicker, at, y, mark, reach, source, text });
export const SPOTS: Spot[] = [
  mk('bina', 'Müze binası', 'Avlu', [-22, 21], 0, [-22, 4.6, 17.6], 4, SRC.egitim, 'Müze 9 Eylül 2011\'de açıldı. Nehre en yakın yerde bulunan mozaikler girişte durur; kentin teraslarında yükselen evlerin mozaikleri sırayla onları izler. Yani müzede yürürken Zeugma\'nın yamacını da tırmanırsın.'),
  mk('kent', 'Fırat ve Zeugma', 'Kent', [10.6, -1.7], 0, [10.6, 1.2, -3.9], 2.4, SRC.egitim, 'Kenti MÖ 300\'de Büyük İskender\'in generallerinden Selevkos Nikator, Fırat\'ın geçit yerinde kurdu. Karşı kıyıya eşi Apama\'nın adıyla ikinci bir kent kurup ikisini köprüyle bağladı. Roma döneminde adı "geçit, köprü" anlamında Zeugma oldu. Önündeki mozaikte Fırat, uzanmış bir nehir tanrısı olarak görünür.'),
  mk('poseidon', 'Poseidon mozaiği', 'Villa', [10.5, -7], 0, [10.5, 1.3, -11.2], 2.6, SRC.bes, 'Poseidon, önü at arkası balık olan hippokamposların üstünde. Altında deniz tanrısı Okeanos ile Tethys\'in başları, çevresinde balıklar var. Bu tabanın bir havuzun ya da yemek odasının zemini olduğu düşünülüyor.'),
  mk('akhilleus', 'Akhilleus mozaiği', 'Villa', [-1, -3.4], 0, [-1, 1.2, -6.8], 2.6, SRC.commons, 'Sahne Skyros adasında geçer: Truva Savaşı\'na gitmesin diye kız kılığında saklanan Akhilleus\'u Odysseus ortaya çıkarır. Zeugma\'nın zengin evlerinde yemek odalarının tabanı böyle hikâyelerle döşenirdi.'),
  mk('musalar', 'Musalar mozaiği', 'Yemek odası', [42, -5.9], 0, [42, 1.5, -10.4], 2.6, SRC.egitim, 'Poseidon Evi\'nin yemek odasından. Şiirin, tarihin, müziğin ve gökbilimin esin perileri olan Musalar anlatılır. Müzenin yorumuna göre konu seçimi ev sahibinin zevkini gösterir: burada yaşayan kişi edebiyat ve müziğe meraklıydı.'),
  mk('hamam', 'Hamam mozaiği', 'Alt kat', [4.4, 7.6], ALT, [4.4, ALT + 1.6, 11.4], 2.8, SRC.egitim, 'Bu kattaki mozaikler Roma hamamından. Bugün baraj gövdesinin altında kalan yerden çıkarıldılar. Evlerin renkli sahnelerinden farklı olarak burada siyah beyaz geometrik desenler var.'),
  mk('mars', 'Mars heykeli', 'Bronz', [-5, 7.6], 0, [-5, 2.3, 10.4], 2.4, SRC.aa, 'Yaklaşık 2 bin yıllık bronz heykel, miğferli genç bir savaşçıyı gösterir. Göz bebekleri altın ve gümüş kakmalıdır. Yüksek bir sütunun üstünde durduğu için her kattan görünür; 2026\'da yakından bakılabilsin diye seyir platformu yapıldı. Buradaki heykel temsilîdir.'),
  mk('europa', 'Europa\'nın kaçırılışı', 'Üst kat', [37.5, -13.4], UST, [37.5, UST + 3.6, -15.8], 2.6, SRC.bes, 'Müzenin öne çıkardığı beş eserden biri. Boğa kılığına giren Zeus, Fenikeli prenses Europa\'yı denizin üstünden kaçırır. Yanlarında yine deniz canavarına binmiş ikinci bir kadın yol alır.'),
  mk('cingene', '"Çingene Kızı"', 'Karanlık oda', [55, -12.6], UST, [55, UST + 2.8, -16], 3, SRC.bes, 'Zeugma\'nın simgesi. Bir çingene kızına benzetildiği için bu adı aldı, ama kim olduğu bilinmiyor; toprak ana Gaia olabileceği de öne sürülüyor. Müze onu labirentle girilen karanlık bir odada, tek ışık altında gösterir.'),
  mk('iade', 'Kaçırılan parçalar', 'Geri dönüş', [56.6, -8.6], UST, [57.4, UST + 2, -9], 2.2, SRC.daily, 'Mozaiğin parçaları 1960\'larda yurt dışına kaçırılıp satılmıştı. Eksik parçalar yıllar sonra Amerika Birleşik Devletleri\'nden geri alındı ve Aralık 2018\'de Gaziantep\'te sergilenmeye başladı.'),
];
export const START: { at: V2; y: number; yaw: number } = { at: [-31, 38], y: 0, yaw: -0.4 };
export function nearestSpot(x: number, z: number, y: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { const d = Math.hypot(s.at[0] - x, s.at[1] - z); if (Math.abs(s.y - y) < 1.5 && d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}
export const BOUNDS = { x0: -60, x1: 60, z0: -19, z1: 45 };
