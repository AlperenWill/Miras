/**
 * Kilis — Oylum Höyük: "Katman Katman" (kısa oyun). Saf veri (three.js'siz, test edilir).
 *
 * Eksenler: +x doğu, +z güney; (0,0) = 36.69894 K, 37.17850 D. y = 0 deniz seviyesinden 588 m. Çevre arazi gerçek yükseklik verisinden,
 * höyüğün kenarı, köy evleri ve yollar OpenStreetMap'ten gelir. Yükseklik verisi höyüğü yumuşattığı için tepe kodla kurulur: iki doruk,
 * aralarındaki boyun ve kuzeybatıdaki kazı alanı havadan fotoğrafa bakılarak yerleştirildi. Belirsizlikler: docs/OYLUM.md.
 *
 * Mekanik: kazı yukarıdan aşağı ilerler; üstteki katman açılmadan alttakine geçilmez. Dört katmandan sonra kesit panosunda dönemler dizilir.
 */
import { boy } from '../shared/boy';
import veri from './arazi.json';
import { dec, n2, sample, sm } from '../shared/grid';
export type V2 = [number, number];
const { abs, cos, exp, hypot, max, min, sin } = Math;
export const UZAK = dec(veri.uzak, 10), ORTA = dec(veri.orta, 10);
export const CIZGI = veri.cizgi as V2[];
/** Köy evleri: merkez x, z, yarı boyutlar, açı */
export const EVLER = veri.ev as [number, number, number, number, number][];
export const YOLLAR = veri.yol as [number, V2[]][];

export function nearestOn(L: V2[], x: number, z: number, kapali = false): { d: number; s: number } {
  let d = Infinity, s = 0, acc = 0; const n = L.length;
  for (let i = 0; i < (kapali ? n : n - 1); i++) { const [ax, az] = L[i], [bx, bz] = L[(i + 1) % n], vx = bx - ax, vz = bz - az, l = boy(vx, vz) || 1e-6, t = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / (l * l))), e = boy(x - ax - vx * t, z - az - vz * t); if (e < d) { d = e; s = acc + t * l; } acc += l; }
  return { d, s };
}
export function icinde(P: V2[], x: number, z: number) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
/** Höyüğün kenarına uzaklık; içeride artı */
export const kenar = (x: number, z: number) => { const d = nearestOn(CIZGI, x, z, true).d; return icinde(CIZGI, x, z) ? d : -d; };

/* ===================== höyük ===================== */
/** Kapıdan iki doruk arasındaki boyna çıkan toprak yol */
export const PATIKA: V2[] = [[-124, -154], [-104, -148], [-80, -128], [-56, -100], [-38, -66], [-28, -36], [-22, -4], [-6, 50], [16, 104], [30, 134]];
export const KAPI: V2 = [-104, -148];
/** Kazı alanının kuzeyindeki eski oyuk */
export const OYUK: V2 = [-58, -66];
const bump = (x: number, z: number, cx: number, cz: number, rx: number, rz: number) => exp(-(((x - cx) / rx) ** 2) - ((z - cz) / rz) ** 2);
export function natural(x: number, z: number): number {
  const b = abs(x) > 1780 || abs(z) > 1780 ? sample(UZAK, x, z) : sample(ORTA, x, z);
  if (abs(x) > 260 || abs(z) > 300) return b;
  const d = kenar(x, z), p = sm(-34, 66, d); if (p <= 0) return b;
  const yol = nearestOn(PATIKA, x, z).d, ust = 25 + 5.5 * bump(x, z, 48, -5, 48, 95) + 4.5 * bump(x, z, -48, 62, 24, 62) - 4 * bump(x, z, 0, -150, 90, 60), yamac = p * (1 - p) * 4;
  let h = b + ust * p - 4.2 * exp(-((yol / 13) ** 2)) * sm(8, 50, d) - 5.5 * bump(x, z, OYUK[0], OYUK[1], 12, 10) + 2.2 * bump(x, z, -76, -58, 9, 8);
  const y2 = sm(2.2, 7, yol); h += y2 * (n2(x / 13, z / 13) * 0.9 * yamac + n2(x / 4.3, z / 4.3) * 0.22 + yamac * abs(n2(x / 7 + 9, z / 7)) * -1.1);
  return h;
}

/* ===================== kazı alanları ===================== */
/** Kuzeybatı Alan (44 × 40 m) ve doğu doruktaki küçük sondaj. Kareler 10 × 10 m plan kareleri gibi kuzeye hizalıdır. */
export const ALAN = { x0: -86, x1: -42, z0: -34, z1: 6 }, SONDAJ = { x0: 41, x1: 52, z0: -20, z1: -15 };
const ZEMIN = natural(-50, -14);
/** Tabanlar (m): 0 yanmış hücreler, 1 silo, 2 fırın ve çöp tabakası, 3 saray */
export const TABAN = [ZEMIN - 2.6, ZEMIN - 3.6, ZEMIN - 5.4, ZEMIN - 8.2];
const X1 = -54, X2 = -64.5, Z1 = -13;
interface Rampa { x0: number; x1: number; z0: number; z1: number; ek: 'x' | 'z'; a: number; b: number }
export const RAMPALAR: Rampa[] = [
  { x0: -46.2, x1: -44.2, z0: -34.3, z1: -27.5, ek: 'z', a: natural(-45.2, -34.4), b: TABAN[0] },
  { x0: -47.4, x1: -45.4, z0: -13.2, z1: -10, ek: 'z', a: TABAN[0], b: TABAN[1] },
  { x0: -58.6, x1: -53.8, z0: 2.6, z1: 4.6, ek: 'x', a: TABAN[2], b: TABAN[1] },
  { x0: -69.8, x1: -64.3, z0: -24.4, z1: -22.4, ek: 'x', a: TABAN[3], b: TABAN[2] },
];
/** Saray duvarları: kuzeybatı–güneydoğu doğrultulu, ortalama 1,80–1,85 m kalın; kapılar yaklaşık 90 cm, oyunda geçilebilsin diye 1,2 m */
export const SARAY = { o: [-75, -15.5] as V2, u: [-0.64, -0.768] as V2, kalin: 1.82, yuk: 1.35 };
export const duvarlar: { a: V2; b: V2 }[] = (() => { const P = (p: number, q: number): V2 => [SARAY.o[0] + SARAY.u[0] * p - SARAY.u[1] * q, SARAY.o[1] + SARAY.u[1] * p + SARAY.u[0] * q], L: [number, number, number, number][] = [
  [-13, 4, -7, 4], [-5.8, 4, 4.9, 4], [6.1, 4, 14, 4], [-13, -4, 14, -4], [0, -4, 0, -0.6], [0, 0.6, 0, 4], [-10, -4, -10, 4], [11, -4, 11, 4], [-10, 4, -10, 9.5]];
  return L.map(([a, b, c, d]) => ({ a: P(a, b), b: P(c, d) })); })();
/** Yanmış hücre odaların ince duvarları (kerpiç, yanıktan kızarmış): x0, z0, x1, z1 */
export const HUCRE: [number, number, number, number][] = [[-53.3, -27, -47.6, -27], [-53.3, -23.6, -51.3, -23.6], [-50.3, -23.6, -47.6, -23.6], [-53.3, -19.8, -47.6, -19.8], [-53.3, -27, -53.3, -19.8], [-47.6, -27, -47.6, -25.8], [-47.6, -24.8, -47.6, -21.8], [-47.6, -20.7, -47.6, -19.8]];
export const SILO = { x: -50, z: -5, r: 2, h: 2 }, FIRIN = { x: -59.4, z: -20, a: 1.5, b: 1, h: 0.75 }, COPLUK = { x: -59.6, z: -9.6, r: 2.6 };
const cukurlar: [number, number, number, number, number][] = [[-45, -3, 0.8, 0.7, 1], [-51, 2.8, 0.7, 0.5, 1], [-62.4, -28, 0.9, 0.7, 2], [-57, -30, 1.1, 0.5, 2], [-61.5, -1.5, 0.8, 0.8, 2], [-67.4, -30, 1.2, 0.9, 3], [-68, 2, 0.8, 0.6, 3]];
/** Saray duvarının içinde mi (uçları düz); pay: çevresine eklenen genişlik */
const duvarda = (w: { a: V2; b: V2 }, x: number, z: number, pay = 0) => { const vx = w.b[0] - w.a[0], vz = w.b[1] - w.a[1], l = hypot(vx, vz), u = ((x - w.a[0]) * vx + (z - w.a[1]) * vz) / l, v = abs((x - w.a[0]) * vz - (z - w.a[1]) * vx) / l; return u > -pay && u < l + pay && v < SARAY.kalin / 2 + pay; };
const segD = (a: V2, b: V2, x: number, z: number) => nearestOn([a, b], x, z).d;
const kat = (x: number, z: number) => (x > X1 ? (z < Z1 ? 0 : 1) : x > X2 ? 2 : 3);
const ic = (r: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number, p = 0) => x > r.x0 - p && x < r.x1 + p && z > r.z0 - p && z < r.z1 + p;
export type Tur = 'dogal' | 'taban' | 'duvar' | 'yanik' | 'kul' | 'siva' | 'cukur';
/** Kazılmış yüzey: yükseklik ve cinsi. duvarsiz: saray duvarları kerpiç kutularla ayrıca çizildiğinde */
export function kazi(x: number, z: number, duvarsiz = false): { y: number; t: Tur } {
  const n = natural(x, z), jx = x + n2(z / 1.3, x / 5) * 0.16, jz = z + n2(x / 1.3, z / 5) * 0.16;
  if (ic(SONDAJ, jx, jz)) return { y: n - 2.1, t: 'taban' };
  for (const r of RAMPALAR) if (ic(r, x, z)) { const f = r.ek === 'z' ? (z - r.z0) / (r.z1 - r.z0) : (x - r.x0) / (r.x1 - r.x0), y = r.a + (r.b - r.a) * f; if (y < n + 0.05) return { y: min(y, n), t: 'taban' }; }
  if (!ic(ALAN, jx, jz)) return { y: n, t: 'dogal' };
  const k = kat(jx, jz), y0 = TABAN[k]; let y = y0 + n2(x / 2.2, z / 2.2) * 0.05, t: Tur = 'taban';
  if (y > n) return { y: n, t: 'dogal' };
  for (const [cx, cz, r, h, kk] of cukurlar) if (kk === k) { const d = hypot(x - cx, z - cz); if (d < r + 0.15) return { y: y0 - h * sm(r + 0.15, r - 0.3, d), t: 'cukur' }; }
  if (k === 0) for (const [a, b, c, d] of HUCRE) { if (segD([a, b], [c, d], x, z) < 0.3) return { y: y0 + 0.62 + n2(x * 1.4, z * 1.4) * 0.14, t: 'yanik' }; if (x > -53.6 && x < -47.4 && z > -27.3 && z < -19.6) t = 'yanik'; }
  if (k === 1) { const d = hypot(x - SILO.x, z - SILO.z); if (d < SILO.r + 0.15) return { y: y0 - SILO.h * sm(SILO.r + 0.15, SILO.r - 0.35, d), t: 'cukur' }; }
  if (k === 2) { const e = hypot((x - FIRIN.x) / FIRIN.a, (z - FIRIN.z) / FIRIN.b), d = hypot((x - FIRIN.x) / (FIRIN.a + 0.3), (z - FIRIN.z) / (FIRIN.b + 0.3)); if (d < 1) return e < 1 ? { y: y0 - 0.25, t: 'kul' } : x < FIRIN.x - 1.1 && abs(z - FIRIN.z) < 0.35 ? { y: y0 - 0.1, t: 'kul' } : { y: y0 + FIRIN.h + n2(x * 2, z * 2) * 0.1, t: 'yanik' }; if (hypot(x - COPLUK.x, (z - COPLUK.z) * 0.8) < COPLUK.r + n2(x, z) * 0.4) t = 'kul'; }
  if (k === 3) for (const w of duvarlar) { if (duvarda(w, x, z)) { if (!duvarsiz) { y = y0 + SARAY.yuk; t = 'duvar'; } break; } if (duvarda(w, x, z, 0.3)) t = 'siva'; }
  return { y: min(y, n), t };
}
export function groundY(x: number, z: number): number { return ic(ALAN, x, z, 1) || ic(SONDAJ, x, z, 1) ? kazi(x, z).y : natural(x, z); }

/* ===================== yürüyüş ===================== */
/** Güney doruktaki küçük yapı */
export const KULUBE: V2 = [-12, 104];
export const KABIN: V2 = [-94, -158];
export const BOUNDS = { x0: -135, x1: 140, z0: -200, z1: 160 };
const YAKIN_EV = EVLER.filter(([x, z]) => kenar(x, z) > -30);
export function walkable(x: number, z: number): boolean {
  const d = kenar(x, z), p = nearestOn(PATIKA, x, z);
  if (d < 6 && !(p.d < 3.2 && p.s < 60)) return false;
  if (hypot(x - KULUBE[0], z - KULUBE[1]) < 3.2) return false;
  for (const [ex, ez, a, b, t] of YAKIN_EV) { const dx = x - ex, dz = z - ez, u = dx * cos(t) + dz * sin(t), v = -dx * sin(t) + dz * cos(t); if (abs(u) < a + 2 && abs(v) < b + 2) return false; }
  return true;
}
/** Bir adımda çıkılabilecek ve inilebilecek en büyük fark: kazı duvarları ve çukurlar geçilmez */
const BAK = 0.35, CIK = 0.42;
const gecer = (x: number, z: number, ux: number, uz: number) => { const y = groundY(x, z); return abs(groundY(x + ux * BAK, z + uz * BAK) - y) < CIK; };
export function slide(p: V2, dx: number, dz: number): V2 {
  let [x, z] = p;
  if (dx && walkable(x + dx, z) && gecer(x, z, Math.sign(dx), 0) && abs(groundY(x + dx, z) - groundY(x, z)) < CIK) x += dx;
  if (dz && walkable(x, z + dz) && gecer(x, z, 0, Math.sign(dz)) && abs(groundY(x, z + dz) - groundY(x, z)) < CIK) z += dz;
  return [x, z];
}

/* ===================== katmanlar ===================== */
export interface Source { title: string; url: string }
const SRC = {
  sabah: { title: 'Daily Sabah — Excavation resumes in Oylum Höyük on Syrian border', url: 'https://www.dailysabah.com/arts/excavation-resumes-in-oylum-hoyuk-on-syrian-border/news' },
  aa: { title: 'Anatolian Archaeology — Excavations started at Oylum Höyük', url: 'https://anatolianarchaeology.net/excavations-started-at-oylum-hoyuk-one-of-the-largest-mounds-in-the-middle-east' },
  rapor: { title: 'Oylum Höyük 2019–2020 kazı raporu (Academia)', url: 'https://www.academia.edu/79404536/' },
  saray: { title: 'Atilla Engin 2024 — Oylum Höyük Orta Tunç Çağı sarayı (Academia)', url: 'https://www.academia.edu/120372519/' },
  kilise: { title: 'E. Özgen, A. Engin, M. Acara Eser, E. Eser — Oylum 2006: Mozaikli Bazilika kazısı', url: 'https://www.academia.edu/39724857/OYLUM_2006_MOZAIKLI_BAZILIKA_KAZISI' },
};
export type Period = 'edc' | 'gtc' | 'otc2' | 'otc1';
/** Panoda karışık sırayla durur */
export const PERIODS: { id: Period; label: string }[] = [
  { id: 'otc2', label: 'Orta Tunç Çağı II başı' }, { id: 'edc', label: 'Erken Demir Çağı' }, { id: 'otc1', label: 'Orta Tunç Çağı I' }, { id: 'gtc', label: 'Geç Tunç Çağı II' },
];
/** k. katman (0: en üst): kazı noktası, toprak yığını, buluntu ve dönemi */
export interface Cut { k: number; at: V2; heap: V2; r: number; find: string; kat: string; period: Period; text: string; source: Source }
export const CUTS: Cut[] = [
  { k: 0, at: [-46.2, -22.8], heap: [-49.6, -21.8], r: 1.35, find: 'Yanmış hücre odalar', kat: 'IVc', period: 'edc',
    text: 'En üstte küçük, bitişik odalar çıktı. Yangın kerpiç duvarları kızartmış. Kazı ekibi bu hücre gibi odaları Oylum IVc tabakasına, Geç Tunç Çağı\'ndan Erken Demir Çağı\'na geçişin ardına koyuyor. (Odaların buradaki planı temsilîdir.)', source: SRC.rapor },
  { k: 1, at: [-47, -5], heap: [SILO.x, SILO.z], r: 2.1, find: 'Silo çukuru', kat: 'Va', period: 'gtc',
    text: 'Bir alt düzlükte yaklaşık 4 m genişliğinde ve 2 m derinliğinde yuvarlak bir çukur var. Kazı raporu onu Oylum Va tabakasından bir silo olarak tanıtıyor: tahıl gibi ürünler böyle çukurlarda saklanırdı. Üstten açılan çukurlar daha eski tabakaları keser; arkeologlar bu yüzden her çukurun nereden başladığını ararlar.', source: SRC.rapor },
  { k: 2, at: [-57.4, -8.2], heap: [COPLUK.x, COPLUK.z], r: 1.7, find: 'Küllü çöplükten heykelcikler', kat: 'VIb', period: 'otc2',
    text: 'Saray yıkıldıktan sonra burası bir işlik ve çöplük oldu. Küllü toprakta çok sayıda insan ve hayvan heykelciği bulundu; yakınında 3 × 2 m\'lik oval bir çömlek fırını var. Gördüğün kadın gövdesi ile boğa, Tunç Çağı heykelciklerinin 3B taramasıdır; buradaki yerleri temsilîdir ve görülebilsin diye büyütüldüler.', source: SRC.rapor },
  { k: 3, at: [-73.6, -9.3], heap: [-74.6, -11.2], r: 1.3, find: 'Sarayın mutfağı', kat: 'VIc', period: 'otc1',
    text: 'En altta çok katlı bir kerpiç saray duruyor. Duvarları ortalama 1,80–1,85 m kalın. Yanmış zeytin çekirdeklerinden yapılan tarihlemeye göre yaklaşık MÖ 1900–1745 arasında kullanıldı ve MÖ 18. yüzyılda bir yangınla yıkıldı. Depolar yağmalanmıştı; mutfakta iki yetişkin kadının iskeleti bulundu. (Kaplar temsilîdir, iskeletler gösterilmez.)', source: SRC.saray },
];
export const CUT_REACH = 1.9;
export function nearestCut(x: number, z: number): Cut | null { let b: Cut | null = null, bd = CUT_REACH; for (const c of CUTS) { const d = hypot(c.at[0] - x, c.at[1] - z); if (d < bd) { bd = d; b = c; } } return b; }
/** Kazı sırası: k. katman ancak üstündekiler kazıldıysa kazılır */
export const canDig = (k: number, dug: number[]) => CUTS.filter((c) => c.k < k).every((c) => dug.includes(c.k));
export const orderOk = (assign: Record<number, Period>) => CUTS.every((c) => assign[c.k] === c.period);

/* ===================== duraklar ===================== */
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: [number, number, number] }
const mk = (id: string, name: string, kicker: string, at: V2, m: V2, text: string, source: Source, reach = 4): Spot => ({ id, name, kicker, at, reach, text, source, mark: [m[0], groundY(m[0], m[1]) + 1.5, m[1]] });
export const SPOTS: Spot[] = [
  mk('hoyuk', 'Oylum Höyük', 'Höyük', [-94, -140], [-90, -138],
    'Oylum Höyük, yaklaşık 460 × 320 m boyutları ve 37 m\'ye varan yüksekliğiyle bölgenin en büyük höyüklerinden biridir. Bu tepe doğal değildir: aynı yerde binlerce yıl üst üste kurulan yerleşimlerin yıkıntısından oluşmuştur.', SRC.sabah, 5),
  mk('kazi', 'Kuzeybatı Alan', 'Kazı', [-39.5, -30], [-41, -26],
    'Kazılar 1980\'lerin sonundan beri sürüyor; başkanı Atilla Engin. Saray bu alanda, 2007\'den beri ortaya çıkarılıyor. Engin, kentin eski adının Ulisim, sonra da Kuilzila ya da Ukulzat olabileceğini öne sürüyor; bu bir öneridir, kesinleşmedi.', SRC.aa),
  mk('sondaj', 'Doğu doruk', 'Manzara', [47, -11.5], [47, -13.5],
    'Höyüğün iki doruğu ve aralarında alçak bir boyun var. Doğu eteğinde Oylum köyü, çevrede zeytinlikler ve kırmızı topraklı tarlalar uzanır. Buradaki küçük açmanın yeri havadan fotoğraftan alındı; ölçüsü yaklaşıktır.', SRC.sabah, 5),
  mk('bazilika', 'Mozaikli Bazilika', 'Uzaktan görünür', [-52, 40], [-54, 41],
    'Güneybatıda, Akpınar Deresi yanındaki tonoz çatının altında 5.–6. yüzyıldan bir kilise var. Yapı üç apsisliydi; girişteki narteksle birlikte 45 × 21 m\'ye ulaşıyordu ve zemini mozaik kaplıydı. Kaçak kazılar zarar verince 1999\'da kurtarma kazısı başladı.', SRC.kilise, 6),
];
export const CARD_ORDER = { id: 'kesit', name: 'Kesit okundu', kicker: 'Üst üste binme',
  text: 'Dönemleri doğru dizdin: en altta Orta Tunç Çağı I sarayı, üstünde Orta Tunç Çağı II çöplüğü ve fırını, sonra Geç Tunç Çağı silosu, en üstte Erken Demir Çağı odaları. Arkeologlar höyüğün zamanını bu sıradan okur.', source: SRC.rapor };
export const START: { at: V2; yaw: number } = { at: [-121, -153.1], yaw: Math.atan2(-0.955, -0.29) };
export function nearestSpot(x: number, z: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { const d = hypot(s.at[0] - x, s.at[1] - z); if (d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}
