/**
 * Şırnak Cizre — Kırmızı Medrese: "Tuğla Tuğla" (kısa oyun). Saf veri (three.js'siz, test edilir).
 *
 * Eksenler yapıya göredir: +x yapının doğusu, +z güneyi; yapı gerçek kuzeyden 20° doğuya dönük olduğundan arazi, yollar ve evler
 * bu eksene çevrildi (0,0 = 37.32517 K, 42.18818 D). y = 0 avlu döşemesi; sokak 1,1 m aşağıda. Plan Tuncer'in 1973 rölövesinden
 * ölçüldü; yükseklikler fotoğraflardan tahmindir. Kuzey kanat bugünkü gibi yalnız temel duvarlarıdır.
 *
 * Mekanik: üç yerde eksik tuğlalar yapının kendi örgüsüne göre döndürülüp yerine konur (düz sıra, V örgü, halka örgü).
 * Eksik tuğlaların yerleri TEMSİLÎDİR. Belirsizlikler: docs/CIZRE.md.
 */
import { boy } from '../shared/boy';
import veri from './arazi.json';
import { dec, sample, sm } from '../shared/grid';
export type V2 = [number, number];
export type V3 = [number, number, number];
const { PI, abs, hypot, max, min } = Math;
export const UZAK = dec(veri.uzak, 10), GENIS = dec(veri.genis, 10), ORTA = dec(veri.orta, 10);
/** Yapılar: merkez x, z, yarı boyutlar, açı (OpenStreetMap) */
export const EVLER = veri.ev as [number, number, number, number, number][];
export const YOLLAR = veri.yol as [number, V2[]][];
export function nearestOn(L: V2[], x: number, z: number): number {
  let d = Infinity; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1e-6, t = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / l)); d = min(d, boy(x - ax - vx * t, z - az - vz * t)); } return d;
}

/* ===================== yapı ===================== */
export const DIS = { x0: -14.34, x1: 14.34, z0: -18.68, z1: 18.68 };
export const AVLU = { x0: -7.83, x1: 7.74, z0: -10.3, z1: 8.77 };
export const SOKAK = -1.1;
/** Tavan: X/Z ekseni o yönde beşik tonoz, K kubbe (us: üzengi, h: kubbe halkası, t: tepe) */
export interface Oda { id: string; x0: number; x1: number; z0: number; z1: number; tavan: 'X' | 'Z' | 'K'; h: number; us?: number; t?: number; sivali?: boolean }
const oda = (id: string, x0: number, x1: number, z0: number, z1: number, tavan: Oda['tavan'], h: number, us?: number, t?: number, sivali?: boolean): Oda => ({ id, x0, x1, z0, z1, tavan, h, us, t, sivali });
export const ODALAR: Oda[] = [
  oda('revakB', -7.4, -3.5, 9.45, 11.87, 'Z', 3.75), oda('revak', -2.9, 2.8, 9.45, 11.87, 'Z', 5.05), oda('revakD', 3.4, 7.4, 9.45, 11.87, 'Z', 3.75),
  oda('mescitB', -7.41, -2.95, 12.36, 17.5, 'K', 4.45, 2.5, 5.4), oda('mescit', -2.45, 2.45, 12.36, 17.5, 'K', 4.45, 2.5, 5.4), oda('mescitD', 2.95, 7.45, 12.36, 17.5, 'K', 4.45, 2.5, 5.4, true),
  oda('on', -10.84, -8.4, 8.73, 11.17, 'K', 3, 2.1, 3.6), oda('sori', -13.63, -8.49, 11.98, 16.84, 'K', 3.7, 1.9, 4.5, true),
  oda('gd1', 8.8, 12.9, 8.94, 13.04, 'K', 3.5, 1.9, 4.3), oda('gd2', 8.8, 12.9, 13.42, 17.52, 'K', 3.5, 1.9, 4.3),
  oda('b1', -9.33, -8.3, 5.2, 8.1, 'X', 3.7), oda('b2', -9.33, -8.3, 1.7, 4.7, 'X', 3.7), oda('eyvan', -12.98, -8.3, -2.52, 1.02, 'X', 4.5), oda('b4', -9.33, -8.3, -6.5, -3.3, 'X', 3.7), oda('b5', -9.33, -8.3, -10, -7, 'X', 3.7),
  oda('hucre', -13.3, -10, 1.95, 4.45, 'X', 2.95),
  oda('d1', 8.2, 9.5, 5.4, 8.3, 'X', 3.7), oda('d2', 8.2, 9.5, 2, 5, 'X', 3.7), oda('giris', 8.2, 13.8, -2.5, 1.1, 'X', 5.25),
];
/** Geçit: ax yönünde a'dan b'ye, öbür eksende c merkezli. kapı: kapalı kanat, kanat: açık kapı */
export interface Gecit { ax: 'x' | 'z'; a: number; b: number; c: number; w: number; h: number; y0?: number; kind: 'tudor' | 'yuvarlak' | 'düz'; tip: 'açık' | 'kapı' | 'kanat' | 'pencere' }
const g = (ax: 'x' | 'z', a: number, b: number, c: number, w: number, h: number, kind: Gecit['kind'], tip: Gecit['tip'] = 'açık', y0 = 0): Gecit => ({ ax, a, b, c, w, h, kind, tip, y0 });
export const GECIT: Gecit[] = [
  g('z', 8.77, 9.45, -5.55, 3.46, 3.55, 'tudor'), g('z', 8.77, 9.45, -0.05, 5.19, 4.9, 'tudor'), g('z', 8.77, 9.45, 5.45, 3.42, 3.55, 'tudor'),
  g('x', -3.5, -2.9, 10.66, 1.9, 2.2, 'tudor'), g('x', 2.8, 3.4, 10.66, 1.9, 2.2, 'tudor'),
  g('z', 11.87, 12.36, -0.05, 1.5, 2.45, 'düz', 'kanat'), g('z', 11.87, 12.36, -0.05, 0.95, 1.15, 'yuvarlak', 'pencere', 3.3), g('z', 11.87, 12.36, -5, 0.95, 1.35, 'düz', 'pencere', 0.65), g('z', 11.87, 12.36, 5, 0.95, 1.35, 'düz', 'pencere', 0.65),
  g('x', -8.4, -7.4, 10.3, 0.85, 1.95, 'düz'), g('x', 7.4, 8.8, 10.6, 0.85, 1.95, 'düz'), g('z', 11.17, 11.98, -9.6, 0.82, 1.85, 'düz', 'kanat'), g('z', 13.04, 13.42, 10.85, 0.9, 1.9, 'düz'),
  g('x', -2.95, -2.45, 14.93, 4.6, 4.2, 'tudor'), g('x', 2.45, 2.95, 14.93, 4.6, 4.2, 'tudor'), g('z', 17.5, 18.68, -5.2, 0.9, 1.5, 'yuvarlak', 'pencere', 1.5), g('z', 17.5, 18.68, 5.2, 0.9, 1.5, 'yuvarlak', 'pencere', 1.5),
  g('x', -14.34, -13.63, 14.4, 0.85, 1.25, 'yuvarlak', 'pencere', 1.35), g('x', 12.9, 14.34, 11, 0.45, 0.9, 'düz', 'pencere', 1.5), g('x', 12.9, 14.34, 15.5, 0.45, 0.9, 'düz', 'pencere', 1.5),
  ...([[6.65, 2.63], [3.2, 2.79], [-0.75, 3.46], [-4.9, 2.99], [-8.5, 2.88]] as V2[]).map(([c, w]) => g('x', -8.3, -7.83, c, w, c === -0.75 ? 4.4 : 3.55, 'tudor')),
  ...[6.65, 3.2, -4.9, -8.5].flatMap((c) => [g('x', -10, -9.33, c, 0.87, 1.9, 'düz', c === 3.2 ? 'kanat' : 'kapı'), g('x', -10, -9.33, c, 0.42, 0.62, 'yuvarlak', 'pencere', 2.35)]), g('x', -14.34, -13.3, 3.85, 0.3, 0.7, 'düz', 'pencere', 1.4),
  g('x', 7.74, 8.2, 6.85, 2.7, 3.55, 'tudor'), g('x', 7.74, 8.2, 3.5, 2.8, 3.55, 'tudor'), g('x', 9.5, 10.1, 6.85, 0.85, 1.9, 'düz', 'kapı'), g('x', 9.5, 10.1, 3.5, 0.85, 1.9, 'düz', 'kapı'), g('x', 9.5, 10.1, 6.85, 0.42, 0.62, 'yuvarlak', 'pencere', 2.35), g('x', 9.5, 10.1, 3.5, 0.42, 0.62, 'yuvarlak', 'pencere', 2.35),
  g('x', 7.74, 8.2, -0.7, 3.5, 5.2, 'tudor'), g('x', 13.8, 14.6, -0.7, 3.3, 5.7, 'tudor', 'açık', SOKAK),
  g('x', -8.4, -7.83, -13.1, 0.95, 1.95, 'yuvarlak', 'kapı'),
];
/** Güneydeki türbe çıkıntısı: üstte sekizgen oda (y), altta mezar odası (alt) */
export const TURBE = { x: 0.14, z: 21.4, a: 2.64, y: 0.4, alt: -2.3, ust: -0.15, h: 3.5, t: 5.3 };
export const TURBE_DIS: V2[] = [[-4.1, 18.68], [-4.1, 22.8], [-1.55, 25.4], [1.6, 25.4], [4.15, 22.8], [4.15, 18.68]];
export const TKAPI = { x: 1.9, w: 0.85, h: 1.95 };
/** Mezar odasına inen dış merdiven */
export const INIS = { x0: 4.15, x1: 6.55, z: 21.4, w: 1 };
/** Doğu eyvanındaki dört basamak */
export const BASAMAK = { x: 10.9, d: 0.32, n: 4 };
export const KULELER = [11.3, 1.2, -11.3];
export const KUYU = { x: 4.4, z: 0.4, r: 1.02 }, NAMAZGAH = { x0: -5.1, x1: 2.8, z0: -7.8, z1: -0.1, h: 0.27 }, HAVUZ = { x0: 0.1, x1: 1.9, z0: 1.6, z1: 4 }, YATAK = { x0: -5.7, x1: -1.3, z0: 0.6, z1: 3.2 };
/** Kuzey kanadın temelleri: x, z, yarı en, yarı boy */
export const TEMEL: [number, number, number, number][] = [[4, -9.8, 0.55, 0.5], [0.3, -9.8, 0.55, 0.5], [-3.6, -9.8, 0.55, 0.5], [4.5, -12.5, 1.3, 0.42], [0.6, -12.5, 1.35, 0.42], [-3.1, -12.5, 1.3, 0.42], [-7, -12.5, 0.8, 0.42], [4.5, -15.2, 0.42, 2.4], [0.6, -15.2, 0.42, 2.4], [-3.1, -15.2, 0.42, 2.4], [8.1, -9.6, 0.42, 1.6], [10.2, -12.6, 2, 0.4]];
export const KUZEY = { x0: AVLU.x0, x1: 13.8, z0: -18.15, z1: -10.3 };

/* ===================== zemin ===================== */
const DY = sample(ORTA, 17, -0.7) - SOKAK;
export function natural(x: number, z: number): number {
  if (abs(x) < 1590 && abs(z) < 1590) return sample(ORTA, x, z) - DY - 0.75 * sm(-13, -19, x) * sm(-60, -30, x) * sm(60, 25, abs(z));
  return (abs(x) < 5900 && abs(z) < 5900 ? sample(GENIS, x, z) : sample(UZAK, x, z)) - DY;
}
const ic = (x: number, z: number, r: { x0: number; x1: number; z0: number; z1: number }, m = 0) => x > r.x0 + m && x < r.x1 - m && z > r.z0 + m && z < r.z1 - m;
const okt = (x: number, z: number) => max(abs(x - TURBE.x), abs(z - TURBE.z), (abs(x - TURBE.x) + abs(z - TURBE.z)) * Math.SQRT1_2);
/** Dış kütle (avlu ve odalar dâhil) */
export function kutle(x: number, z: number, m = 0) {
  if (x > DIS.x0 - m && x < DIS.x1 + m && z > DIS.z0 - m && z < DIS.z1 + m) return true;
  if (z > 18 && z < 25.4 + m && x > -4.1 - m && x < 4.15 + m && z - 22.8 < (4.12 + m * 1.4 - abs(x - 0.025)) * 1.02) return true;
  return KULELER.some((k) => hypot(x - DIS.x0, z - k) < 2 + m);
}
/** Türbe çıkıntısında iki kat üst üste: oyuncu hangisindeyse o yürünür */
export const kat = { alt: false };
export function katGuncelle(x: number, z: number) { if (x > 2.95 && x < 7 && abs(z - INIS.z) < 0.6) kat.alt = true; else if (!(z > 17.9 && z < 25 && abs(x) < 4)) kat.alt = false; }
const ORTULU = (x: number, z: number, m: number) => ODALAR.some((o) => ic(x, z, o, m)) || GECIT.some((q) => (q.tip === 'açık' || q.tip === 'kanat') && (q.ax === 'x' ? x > q.a - 0.5 && x < q.b + 0.5 && abs(z - q.c) < q.w / 2 - m * 0.75 : z > q.a - 0.5 && z < q.b + 0.5 && abs(x - q.c) < q.w / 2 - m * 0.75));
export function walkable(x: number, z: number): boolean {
  const m = 0.3;
  if (x < -27 || x > 23.5 || z < -27 || z > 36) return false;
  if (z > 17.2 && z < 25 && abs(x - TURBE.x) < 7 && z > 18 || (abs(x - TKAPI.x) < TKAPI.w / 2 - 0.2 && z > 17 && z <= 18)) {
    if (kat.alt) { if (okt(x, z) < TURBE.a - m && !(abs(x - TURBE.x) < 2 && z < 22.7 && z > 20.05 && x < 1.75)) return true; }
    else { if (okt(x, z) < TURBE.a - m) return true; if (abs(x - TKAPI.x) < TKAPI.w / 2 - 0.2 && z > 17 && z < 20) return true; }
    if (x > 2.3 && x < INIS.x1 + 0.4 && abs(z - INIS.z) < (x < INIS.x0 ? 0.2 : 0.28)) return kat.alt || x > 2.95;
    if (x > INIS.x0 - 0.2 && x < INIS.x1 + 0.2 && abs(z - INIS.z) < INIS.w / 2 + 0.4) return false;
  }
  if (kutle(x, z, m)) {
    if (ORTULU(x, z, m)) return !(ic(x, z, { x0: 8, x1: 13.9, z0: -2.6, z1: 1.2 }) && x > 11.6 && abs(z + 0.7) > 1.3) && !(x > -13.7 && x < -11.6 && z > 13.2 && z < 15.7);
    if (hypot(x - KUYU.x, z - KUYU.z) < KUYU.r + m || ic(x, z, HAVUZ, -m) || ic(x, z, YATAK, -0.15)) return false;
    if (ic(x, z, { ...AVLU, z0: -10.6 }, m)) return true;
    return ic(x, z, { ...KUZEY, z1: -10 }, m) && !(x > 7.74 - m && z > -7.5) && !TEMEL.some(([a, c, u, v]) => abs(x - a) < u + 0.22 && abs(z - c) < v + 0.22) || (x > 7.4 && x < 13.5 && z < -7.6 && z > -10.5 && !TEMEL.some(([a, c, u, v]) => abs(x - a) < u + 0.22 && abs(z - c) < v + 0.22));
  }
  return !EVLER_YAKIN.some(([a, c, u, v]) => hypot(x - a, z - c) < max(u, v) + 1);
}
const EVLER_YAKIN = EVLER.filter((e) => hypot(e[0], e[1]) < 80);
export function groundY(x: number, z: number): number {
  if (z > 17.6 && z < 25.4 && abs(x) < 7) {
    if (kat.alt || x > 2.95) { if (x > 2.3 && x < INIS.x1 && abs(z - INIS.z) < 0.5 || (kat.alt && okt(x, z) < TURBE.a)) return x < INIS.x0 + 0.35 ? TURBE.alt : TURBE.alt + Math.ceil((x - INIS.x0 - 0.35) / 0.4) * ((natural(INIS.x1, INIS.z) + 0.04 - TURBE.alt) / 6); }
    else if (okt(x, z) < TURBE.a + 0.3 || (abs(x - TKAPI.x) < 0.6 && z < 20)) return z < 17.95 ? TURBE.y / 2 : TURBE.y;
  }
  if (kutle(x, z, 0)) {
    if (x > BASAMAK.x && z > -2.6 && z < 1.2) return max(SOKAK, -Math.ceil((x - BASAMAK.x) / BASAMAK.d) * (-SOKAK / BASAMAK.n));
    if (ic(x, z, NAMAZGAH)) return NAMAZGAH.h;
    if (z < AVLU.z0 && x > AVLU.x0) return -0.06; return 0.02;
  }
  return natural(x, z) + (x > 14 && z < 40 ? 0.05 : 0.02);
}
export function slide(p: V2, dx: number, dz: number): V2 { let [x, z] = p; const n = Math.ceil(hypot(dx, dz) / 0.12) || 1; for (let i = 0; i < n; i++) { if (walkable(x + dx / n, z)) x += dx / n; if (walkable(x, z + dz / n)) z += dz / n; katGuncelle(x, z); } return [x, z]; }

/* ===================== tuğla örgüsü ===================== */
/** Tuğla: panodaki yeri (0–100) ve doğru açısı (derece, 0/45/90/135) */
export interface Tugla { x: number; y: number; a: number; w?: number }
export interface Orgu { id: string; name: string; at: V2; mark: V3; soru: string; ipucu: string; text: string; parca: Tugla[]; eksik: number[] }
const duvarOrgu = (): Tugla[] => { const L: Tugla[] = []; for (let j = 0; j < 7; j++) { if (j === 2) { for (let i = 0; i < 8; i++) L.push({ x: 8 + i * 12, y: 12 + j * 12.5, a: 90, w: 10 }); continue; } for (let i = 0; i < 5; i++) L.push({ x: (j % 2 ? 10 : 20) + i * 20, y: 12 + j * 12.5 + (j > 2 ? 1 : j < 2 ? -1 : 0), a: 0 }); } return L.filter((t) => t.x < 96); };
const vOrgu = (): Tugla[] => { const L: Tugla[] = []; for (let j = 0; j < 7; j++) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = 50 + s * (9 + i * 17), y = 22 + j * 10 - i * 17 + 10; if (abs(x - 50) + abs(y - 50) < 46) L.push({ x, y, a: s < 0 ? 45 : 135 }); } return L; };
const halkaOrgu = (): Tugla[] => { const L: Tugla[] = []; for (const [r, n] of [[42, 16], [27, 8]]) for (let i = 0; i < n; i++) { const t = (i * 2 * PI) / n, d = (Math.round((t * 180) / PI * 2) / 2 + 90) % 180; L.push({ x: 50 + Math.cos(t) * r, y: 50 + Math.sin(t) * r, a: d, w: r > 40 ? 15 : 18 }); } return L; };
export const ORGULER: Orgu[] = [
  { id: 'duvar', name: 'Avlu cephesi', at: [-6.75, -9.4], mark: [-7.6, 1.5, -9.98], soru: 'Cephenin eksik tuğlalarını yerleştir', ipucu: 'Sıralar yatay, saçak altındaki diş sırası dikeydir.',
    text: 'Medreseye adını kırmızı tuğlası verir. Alt sıralar ve batıdaki sur duvarı bazalt, üstü tuğladır. Avlu cephelerinde tuğla yalnızca duvar değil süstür de: kemerlerin çevresindeki çerçeveler ve saçak altındaki dişler hep tuğla sırasıyla yapılmıştır.', parca: duvarOrgu(), eksik: [2, 7, 12, 17, 24] },
  { id: 'baklava', name: 'Mescidin kubbe geçişi', at: [-5.6, 13.6], mark: [-6.6, 2.1, 12.75], soru: 'Baklavanın içindeki V örgüyü tamamla', ipucu: 'Sol yarı bir yana, sağ yarı öbür yana yatar; ortada V olur.',
    text: 'Kare odadan yuvarlak kubbeye, köşelerde yelpaze gibi açılan baklavalarla geçilir. Baklavaların kenarı alçı çıtalarla çizilmiş, içi V biçiminde dizilmiş tuğlayla doldurulmuştur.', parca: vOrgu(), eksik: [2, 5, 9, 14, 17] },
  { id: 'kubbe', name: 'Güneydoğu odasının kubbesi', at: [10.85, 14.6], mark: [10.85, 2.3, 15.47], soru: 'Kubbenin halkalarını kapat', ipucu: 'Her tuğla halkanın çevresini izler, ortaya bakmaz.',
    text: 'Kubbelerde tuğlalar iç içe halkalar hâlinde döner. Her halka tamamlanınca kendi kendini taşır; usta bir sonrakini onun üstüne örer.', parca: halkaOrgu(), eksik: [2, 6, 12, 17, 21] },
];
export const donukBas = (o: Orgu) => o.eksik.map((i) => (o.parca[i].a + 90) % 180);
export const orguTamam = (o: Orgu, a: number[]) => o.eksik.every((i, k) => a[k] === o.parca[i].a);

/* ===================== duraklar ===================== */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: V3 }
const SRC = {
  sengul: { title: 'Şengül (2014), Kebikeç 38 — Cizre Kırmızı Medrese: mimari, iktidar ve tarih', url: 'https://www.kebikec.org/sayi-38/makale/242-cizre-kirmizi-medrese-mimari-iktidar-ve-tarih' },
  tuncer: { title: 'Tuncer — Mardin-Cizre Kırmızı Medrese (rölöve)', url: 'https://acikerisim.fsm.edu.tr/xmlui/bitstream/handle/11352/1662/Tun%C3%A7er.pdf?sequence=1&isAllowed=y' },
  ktb: { title: 'Şırnak İl Kültür ve Turizm Müdürlüğü — Kırmızı Medrese', url: 'https://sirnak.ktb.gov.tr/TR-372121/kirmizi-medrese.html' },
};
const mk = (id: string, name: string, kicker: string, at: V2, mark: V3, text: string, source: Source, reach = 2.2): Spot => ({ id, name, kicker, at, reach, text, source, mark });
export const SPOTS: Spot[] = [
  mk('giris', 'Giriş eyvanı', 'Dağ Kapı · iç kale', [9.6, -0.7], [9.6, 2.4, 0.6],
    'Medrese Cizre iç kalesinde, Dağ Kapı\'nın yanındadır. Sokaktan dört basamakla bu yüksek eyvana, oradan avluya çıkılır. Giriş ile karşıdaki batı eyvanı aynı çizgidedir.', SRC.tuncer, 2.4),
  mk('eyvan', 'Batı eyvanı ve hücreler', 'Ders ve konaklama', [-9.4, -0.75], [-11.6, 1.7, -0.75],
    'Batı kanadın ortasındaki yüksek eyvanın iki yanında, önleri küçük kemerli nişlerle korunan öğrenci hücreleri sıralanır. Basık ve dört merkezli kemer bütün avluda tekrarlanır. Kuzeydeki kanattan bugün yalnızca temeller kaldı.', SRC.tuncer, 2.6),
  mk('mihrap', 'Mescit', 'Üç kubbe', [-0.25, 15.6], [-0.25, 2.9, 17.1],
    'Enine uzanan mescidi iki geniş kemer üç kubbeli bölüme ayırır. Mihrabın başlığında hicrî 686 (1288) tarihi okunur; araştırmacılar bu parçanın daha eski bir yapıdan getirildiğini düşünür.', SRC.sengul),
  mk('munazara', 'Sekizgen oda', 'Türbenin üstü', [0.14, 21.6], [0.14, 2.1, 22.4],
    'Mescitten iki basamakla çıkılan sekizgen odanın bilginlerin tartıştığı bir münazara salonu olduğu söylenir. Döşemenin ortasındaki sekizgen, alttaki mezar odasının üstüne gelir.', SRC.sengul),
  mk('mezar', 'Mezar odası', 'Azizan beyleri ve Melayê Cizîrî', [1.95, 22.1], [0.6, -1.1, 21.9],
    'Odada yedi mezar taşı vardır; okunan tarihler 1498 ile 1533 arasındadır ve Cizre beylerinin ailesine aittir. Halk, mezarlardan birini şair Melayê Cizîrî\'nin mezarı sayar. Adı okunabilen taşların hiçbirinde geçmez.', SRC.sengul, 1.6),
  mk('sori', 'Şeyh İbrahim Sorî odası', 'Güneybatı köşe', [-10.7, 14.4], [-12.3, 1.7, 14.4],
    'Küçük bir ön odadan geçilen kubbeli köşe odasında yeşil örtülü tek bir sanduka bulunur. Oda, Şeyh İbrahim Sorî\'ye bağlanır.', SRC.tuncer),
  mk('sur', 'Sur duvarı', 'Batı cephesi', [-17.6, -4.6], [-14.9, 0.6, -4.6],
    'Batı duvarı Cizre surlarının üstüne oturur: altı iri bazalt, üstü tuğladır; üç yarım yuvarlak burç öne çıkar. Yapının tarihi tartışmalıdır. Bir görüş onu, Mîr Şeref\'in kenti geri aldığı 1498–1499 sonrasına, başka görüşler 14. yüzyıla ya da 1508\'e verir.', SRC.sengul, 3),
];
export const CARD_DONE = { id: 'usta', name: 'Üç örgü, bir usta eli', kicker: 'Kırmızı Medrese',
  text: 'Düz sıra duvarı, V örgü köşeyi, halka örgü kubbeyi kurdu. Aynı kırmızı tuğla, yalnızca yönü değişerek hem yapıyı taşıyor hem süsünü oluyor. Medrese 2007\'de ve 2020\'den sonra onarıldı. (Oyundaki eksik tuğlaların yerleri temsilîdir.)', source: SRC.sengul };
export const START: { at: V2; yaw: number } = { at: [19.5, 1.6], yaw: PI / 2 };
export function nearestSpot(x: number, z: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { if ((s.id === 'mezar') !== kat.alt && (s.id === 'mezar' || s.id === 'munazara')) continue; const d = hypot(s.at[0] - x, s.at[1] - z); if (d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}
export function nearestOrgu(x: number, z: number): Orgu | null { return kat.alt ? null : ORGULER.find((o) => hypot(o.at[0] - x, o.at[1] - z) < 1.7) ?? null; }
