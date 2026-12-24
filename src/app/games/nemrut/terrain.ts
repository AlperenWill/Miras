/**
 * Nemrut — arazi ve yerleşim (saf; test edilir). 1 birim = 1 m; +x doğu, −z kuzey; (0,0) tümülüsün tepesi, y = 0 batı terasının avlusu.
 * Uzak ve orta arazi gerçek sayısal yükseklik verisidir (arazi.json, scripts/nemrut/varlik.py). Tümülüs, teraslar ve yollar yayımlanmış
 * planlardan ölçülen yerlerine kurulur; ayrıntı ve kaynaklar: docs/NEMRUT.md
 */
import { boy } from '../shared/boy';
import ARAZI from './arazi.json';
import { dec, n2, sample, sm } from '../shared/grid';
const { hypot, max, min, sqrt } = Math;
export type V2 = [number, number];
export const UZAK = dec(ARAZI.uzak, 10), ORTA = dec(ARAZI.orta, 10);
/** Tümülüs: 145 m çap, ~50 m yükseklik (nemrut.org.tr) */
export const TUMULUS = { h: 56, r: 72.5 } as const;
/** Ayrıntılı zemin parçası: ORTA ızgarasının hücrelerine tam oturur (yarı kenar) */
export const PATCH = 150;

/* ---------- teras çerçeveleri: s = heykellere bakan ziyaretçinin sağı, d = heykel sırasından dışarı doğru ---------- */
export interface Frame { o: V2; n: V2; r: V2 }
const frame = (o: V2, a: V2): Frame => { const L = hypot(...a), n: V2 = [a[0] / L, a[1] / L]; return { o, n, r: [n[1], -n[0]] }; };
export const DOGU = frame([62, -25], [0.89, -0.46]), BATI = frame([-69, 46], [-0.87, 0.49]);
export const at = (f: Frame, s: number, d: number): V2 => [f.o[0] + f.r[0] * s + f.n[0] * d, f.o[1] + f.r[1] * s + f.n[1] * d];
export const local = (f: Frame, x: number, z: number): V2 => { const a = x - f.o[0], b = z - f.o[1]; return [a * f.r[0] + b * f.r[1], a * f.n[0] + b * f.n[1]]; };
/** Yerel +z'si dışarı (avluya) bakan nesnenin y dönüşü */
export const yawOf = (f: Frame) => Math.atan2(f.n[0], f.n[1]);
export const COURT = { dogu: 10.5, bati: 0 } as const, PODIUM_Y = { dogu: 17, bati: 2.3 } as const;

/* ---------- yollar (yürünen eksenler; [x, z, y]) ---------- */
type P = [number, number, number];
export const ROADS: Record<'kuzey' | 'merdiven' | 'guney', P[]> = {
  kuzey: [[-84, 27, 0], [-86, 18, 0.3], [-83, -8, 1.3], [-76, -33, 2.6], [-58, -60, 4.6], [-27, -76, 6.8], [1, -80, 8.4], [28, -77, 9.4], [57, -58, 10.3], [74, -56, 10.5], [81, -49, 10.5]],
  merdiven: [[78, -20.5, 10.5], [77, -13, 10.5], [77, -2, 9.8], [73, 24, 6], [63, 48, 2.2], [48, 72, 0], [33, 93, -1.8], [23, 110, -4]],
  guney: [[-64, 63, 0], [-50, 69, 0], [-28, 78, 0.4], [-6, 82, 0.2], [14, 93, -1.5], [28, 100, -2.8]],
};
export const ROAD_W = 2.6;
/** Bir noktanın en yakın yol eksenine uzaklığı */
const YOL = Object.values(ROADS);
export function roadDist(x: number, z: number): number { let m = Infinity; for (const p of YOL) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], ux = bx - ax, uz = bz - az, t = max(0, min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); m = min(m, boy(x - ax - ux * t, z - az - uz * t)); } return m; }
/** Kuzey terası: stel sırasının önündeki düzlük */
export const KUZEY: V2[] = [[-30, -73], [30, -73], [52, -62], [46, -84], [37, -89], [-29, -80.5]];

/* ---------- yükseklik ---------- */
const CTRL: P[] = [...Object.values(ROADS).flatMap((p) => p.flatMap((a, i): P[] => (i ? [[(a[0] + p[i - 1][0]) / 2, (a[1] + p[i - 1][1]) / 2, (a[2] + p[i - 1][2]) / 2], a] : [a]))),
  ...([[-29, -82, 7], [4, -86, 8.4], [37, -91, 9.3], [-40, -80, 5.6]] as P[]), ...[-18, 0, 18].flatMap((s) => [8, 24, 40].map((d): P => [...at(DOGU, s, d), 10.5])), ...[-26, -10, 5, 18].flatMap((s) => [-2, 10, 21].map((d): P => [...at(BATI, s, d), 0]))];
/** Tümülüs çevresindeki zemin (tümülüssüz): yol ve teras kotları arasında ağırlıklı ortalama, dışarıda gerçek yükseklik verisi */
export function ground(x: number, z: number): number {
  const dem = sample(ORTA, x, z), k = sm(100, 142, hypot(x, z)); if (k >= 1) return dem;
  let w = 0, h = 0; for (const [a, b, y] of CTRL) { const q = 1 / (((x - a) ** 2 + (z - b) ** 2) ** 1.6 + 0.02); w += q; h += q * y; }
  return (h / w) * (1 - k) + dem * k;
}
/** Tümülüsün biçimi: düz yamaç (~35°), yuvarlatılmış tepe; 0 etek … 1 tepe */
export const cone = (x: number, z: number) => max(0, (1.006 - sqrt((x * x + z * z) / TUMULUS.r ** 2 + 0.012)) / 0.8965);
const box = (v: number, a: number, b: number, e: number) => sm(a - e, a, v) * sm(b + e, b, v);
export function heightAt(x: number, z: number): number {
  const c = cone(x, z), g = ground(x, z); let h = g + (TUMULUS.h - g) * c; if (c > 0) h += (n2(x * 0.35, z * 0.35) * 0.35 + n2(x * 1.1, z * 1.1) * 0.12) * min(1, c * 6);
  const rough = sm(ROAD_W + 0.5, ROAD_W + 6, roadDist(x, z)) * (c > 0 ? 0 : 1) * sm(PATCH - 2, PATCH - 25, max(Math.abs(x), Math.abs(z)));
  const [es, ed] = local(DOGU, x, z), [ws, wd] = local(BATI, x, z), ec = box(es, -20, 20, 5) * box(ed, 6, 43, 7) * (c > 0 ? 0 : 1), wc = box(ws, -28, 20.5, 3) * box(wd, -6, 21.6, 1.2);
  h += rough * (1 - ec) * (1 - wc) * (n2(x * 0.13, z * 0.13) * 0.9 + n2(x * 0.5 + 9, z * 0.5) * 0.28);
  h += (COURT.dogu - h) * ec; h += (COURT.bati - h) * wc;
  const ep = box(es, -14.6, 14.6, 1.6) * box(ed, -6, 8.6, 0.6); if (ep > 0) { const y = ed < 0 ? 17 : ed < 6 ? 16.6 - (ed / 6) * 4.2 + n2(x * 0.9, z * 0.9) * 0.35 : 12.4 - ((ed - 6) / 3) * 1.9; h += (y - h) * ep; }
  const wp = box(ws, -13, 13, 0.5) * box(wd, -5, 0.9, 0.4); h += (PODIUM_Y.bati - h) * wp;
  return h;
}

/* ---------- heykeller ---------- */
export type Figure = 'antiochos' | 'kommagene' | 'zeus' | 'apollon' | 'herakles';
export const FIGURES: { id: Figure; name: string; text: string }[] = [
  { id: 'antiochos', name: 'Kral I. Antiochos', text: 'Kommagene kralı I. Antiochos (MÖ 69–34) bu kutsal alanı kendisi ve tanrılar için yaptırdı; heykelini tanrıların arasına yerleştirdi.' },
  { id: 'kommagene', name: 'Kommagene (Tykhe)', text: 'Krallığın bereket ve talih tanrıçası; sıradaki tek kadın figür. Başında meyve ve başaklardan bir başlık taşır.' },
  { id: 'zeus', name: 'Zeus-Oromasdes', text: 'Sıranın ortasındaki en büyük figür. Yunan Zeus’u ile Pers Ahura Mazda’sı (Oromasdes) tek bir tanrıda birleşir.' },
  { id: 'apollon', name: 'Apollon-Mithras-Helios-Hermes', text: 'Dört adı birden taşıyan ışık tanrısı; Yunan ve Pers inançlarının Kommagene’deki kaynaşmasının en açık örneği.' },
  { id: 'herakles', name: 'Herakles-Artagnes-Ares', text: 'Güç ve savaş tanrısı; sakallı başı ve omzundaki sopasıyla tanınır.' },
];
export type Side = 'dogu' | 'bati';
export const FRAME: Record<Side, Frame> = { dogu: DOGU, bati: BATI };
/** Sıra (ziyaretçinin solundan sağına): aslan, kartal, Antiochos, Kommagene, Zeus, Apollon, Herakles, kartal, aslan */
export const ROW_S: Record<Side, number[]> = { dogu: [-7.3, -3.9, 0, 3.6, 6.9], bati: [-6.9, -3.6, 0, 3.6, 7] };
export const GUARD_S = { aslan: 12.6, kartal: 10.3 } as const;
/** Gövdelerin (doğu) ve tahtların (batı) yeri */
export function statueSpots(side: Side) { return FIGURES.map((f, i) => { const [x, z] = at(FRAME[side], ROW_S[side][i], -2.4); return { ...f, x, z, y: PODIUM_Y[side] }; }); }
/** Başların bugünkü yeri: doğuda basamakların önünde bir sıra, batıda avluya dağılmış; hepsi dik duruyor */
const WEST_HEADS: [number, number, number][] = [[-9.4, 7.2, 0.25], [-4.6, 9.8, -0.3], [0.6, 7.4, 0.1], [5.2, 10.2, 0.35], [9.2, 7.6, -0.2]];
/** Kartal başları (doğu): sıranın iki ucunda, yerde */
export const EAGLE_HEADS: V2[] = [-10.3, 10.3].map((s) => at(DOGU, s, 10.5));
/** Doğuda başların önündeki halat: ziyaretçi bu çizginin önünde kalır */
export const ROPE = { s0: -9.2, s1: 12.4, d: 12.5 } as const;
/** y: başın alt ucu */
export function headSpot(side: Side, i: number): { x: number; z: number; y: number; turn: number } {
  const [s, d, turn] = side === 'dogu' ? [ROW_S.dogu[i], 10.4 + ((i * 37) % 5) * 0.12, (((i * 29) % 9) - 4) * 0.05] : WEST_HEADS[i], [x, z] = at(FRAME[side], s, d);
  return { x, z, y: COURT[side] + (side === 'dogu' ? 0.3 : -0.08), turn };
}
