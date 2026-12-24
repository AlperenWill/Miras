/**
 * Sümela Manastırı — yerleşim, yürüme yüzeyi ve duraklar (saf veri; Blender betikleri de bunu okur: scripts/blender/dump-sumela.ts).
 *
 * Koordinat: x sağa (cepheye vadiden bakınca), y yukarı (iç avlu = 0), z vadiye. Yerleşim, GeopilotXYZ'nin 3B taramasından (CC BY 4.0) okundu;
 * ölçek kat aralığı ~3 m olacak biçimde kestirildi. Brandanın kapattığı kilise cephesi, avlu ve su kemeri fotoğraflara göre modellendi (docs/SUMELA.md).
 * Yol: orman patikası → su kemerinin yanındaki uzun merdiven → kapı → sahanlık → avluya inen merdiven → avlu → set → kaya kilisesinin içi. Hiçbir yerde geçiş ekranı yok.
 */
import { boy } from '../shared/boy';
export type V2 = [number, number];
export type V3 = [number, number, number];
const smooth = (a: number, b: number, t: number) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Kırık çizgi tablo (x artan) */
const table = (P: V2[], x: number) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return mix(P[i - 1][1], P[i][1], smooth(0, 1, (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]))); return P[P.length - 1][1]; };

/* ===================== yollar: [x, z, y] ===================== */
export interface Way { pts: V3[]; w: number }
export const PATH: Way = { w: 2.8, pts: [[-56, 93, -16], [-69, 84, -14.6], [-82, 70, -12.4], [-90, 53, -9.8], [-87, 39, -7.8], [-77, 31.5, -6.6]] };
export const STAIR: Way = { w: 2.8, pts: [[-77, 31.5, -6.6], [-31.6, 23.6, 11.6]] };
export const GATE: Way = { w: 1.9, pts: [[-31.6, 23.6, 11.6], [-28.6, 23.6, 11.6]] };
/** Avluya inen merdiven (gerçekte de kapıdan sonra aşağı inilir) */
export const DESC: Way = { w: 2.4, pts: [[-27.6, 20.4, 11.6], [-26.8, 19, 11.6], [-22.9, 12, 5.35], [-21.5, 11.2, 5.35], [-17.6, 11.2, 2.3], [-16.3, 10.6, 2.3], [-14.1, 8.6, 0]] };
export function onWay(w: Way, x: number, z: number): { d: number; y: number; t: number } {
  const P = w.pts, best = { d: Infinity, y: 0, t: 0 };
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), d = boy(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best.d) { best.d = d; best.y = mix(a[2], b[2], t); best.t = i - 1 + t; } }
  return best;
}

/* ===================== kapı sahanlığı, avlu ===================== */
export const LANDING_Y = 11.6;
export const LANDING: V2[] = [[-29.4, 20.1], [-29.4, 28.2], [-26.4, 28.8], [-24.9, 26.9], [-25.2, 20.1]];
export const COURT: V2[] = [[-16.7, 9.5], [-15.9, 11.9], [-14.2, 11.5], [-7.8, 9.3], [-7.4, 6.3], [-7.4, -4], [-12, -4], [-14.3, 2]];
/** Sol sıra: mutfak ve hizmet yapıları, çeşme, beyaz yapı. a: L0'dan boyuna uzaklık */
export const LEFT = { a: [-17.3, 9.6] as V2, b: [-14.6, 0.9] as V2, kitchen: [0, 4.9], fountain: [5.6, 8.0], white: [6.0, 9.11] };
/** Vadi yapısının avluya bakan yüzü */
export const INNER: V2[] = [[-21, 13.9], [-14.2, 11.9], [-7.4, 9.7], [-6.3, 6.3], [4.4, 2.7], [17, 0.6]];
/** Kaya kilisesinin cephesi: W0 sol uç; u duvar boyunca, o dışarı (avluya) */
export const CHURCH = { w0: [-15.6, -0.6] as V2, d: [0.805, -0.593] as V2, n: [0.593, 0.805] as V2, len: 11.7, floor: 0.9, thick: 0.9, door: [1.3, 2.5] as V2, room: { u0: 0.9, u1: 10.4, o0: -0.9, o1: -7.1, h: 4.2 }, chapel: { u0: 5.2, u1: 10.3, out: 2.2, h: 4 } };
export const churchUV = (x: number, z: number): V2 => { const dx = x - CHURCH.w0[0], dz = z - CHURCH.w0[1]; return [dx * CHURCH.d[0] + dz * CHURCH.d[1], dx * CHURCH.n[0] + dz * CHURCH.n[1]]; };
export const churchXZ = (u: number, o: number): V2 => [CHURCH.w0[0] + CHURCH.d[0] * u + CHURCH.n[0] * o, CHURCH.w0[1] + CHURCH.d[1] * u + CHURCH.n[1] * o];
/** Kilisenin önündeki set ve çeşmenin yanındaki basamaklar (yerel u, o) */
export const TERRACE = { u0: 0.25, u1: 11.2, out: 3.9, steps: { u0: 0.5, u1: 2.8, o1: 5.5 } };
/** Su kemeri: merdivenin üstünde, kayaya yaslı on kemer */
export const AQUEDUCT = { a: [-78, 29.3] as V2, b: [-34.4, 21.7] as V2, n: 10, top: 21.6, pier: 1.05, depth: 1.6 };

export const inPoly = (P: V2[], x: number, z: number) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };

/* ===================== yürüme ===================== */
/** Yürünen yüzeyin yüksekliği; yürünemeyen yerde null */
export function floorAt(x: number, z: number): number | null {
  const C = CHURCH, [u, o] = churchUV(x, z);
  if (o < 6 && u > -0.2 && u < 12) {
    if (o < C.room.o0 - 0.35 && o > C.room.o1 + 0.4 && u > C.room.u0 + 0.35 && u < C.room.u1 - 1.5) return C.floor;                      // kilisenin içi
    if (o <= 0.45 && o >= C.room.o0 - 0.35 && u > C.door[0] + 0.25 && u < C.door[1] - 0.25) return C.floor;                              // kapı
    const T = TERRACE;
    if (o > 0.42 && o <= T.out && u > T.u0 && u < T.u1) { const k = C.chapel; return u > k.u0 - 0.35 && u < k.u1 + 0.35 && o < k.out + 0.35 ? null : C.floor; }
    if (o > T.out && o < T.steps.o1 && u > T.steps.u0 + 0.2 && u < T.steps.u1 - 0.2) return C.floor * (1 - (o - T.out) / (T.steps.o1 - T.out));
    if (o <= T.out + 0.3) return null;
    if (o < T.steps.o1 && u > T.steps.u0 - 0.25 && u < T.steps.u1 + 0.25) return null;
  }
  if (inPoly(LANDING, x, z)) return LANDING_Y;
  const s = onWay(DESC, x, z); if (s.d < DESC.w / 2 - 0.2 && s.t > 0) return s.y;
  if (inPoly(COURT, x, z)) return s.d < DESC.w / 2 + 0.3 && s.y > 0.1 ? null : 0;
  let y: number | null = null, e = Infinity;                                                            // birleşim yerlerinde ortasına en yakın yol; merdivenin yuvarlak ucu kapı duvarına girmesin
  for (const w of [GATE, STAIR, PATH]) { const q = onWay(w, x, z); if (q.d < w.w / 2 - 0.25 && q.d < e && !(w === STAIR && q.t >= 1)) { e = q.d; y = q.y; } }
  return y;
}
export const walkable = (x: number, z: number) => floorAt(x, z) !== null;
export const groundY = (x: number, z: number) => floorAt(x, z) ?? terrainY(x, z);
/** Duvara değince en yakın açık yöne kayar. Duvarlar eğik olduğu için yalnız x ve z eksenini denemek köşede kilitliyordu */
const KAYMA = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4];
export function slide(p: V2, dx: number, dz: number): V2 {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12)), a = dx / n, b = dz / n; let [x, z] = p;
  for (let i = 0; i < n; i++) for (const k of KAYMA) { const c = Math.cos(k), s = Math.sin(k), u = x + (a * c - b * s) * c, v = z + (a * s + b * c) * c; if (walkable(u, v)) { x = u; z = v; break; } }
  return [x, z];
}

/* ===================== arazi ===================== */
const FOOT: V2[] = [[-160, -2], [-75, -5], [-45, -4], [-31, -1], [-15, -12], [5, -21], [45, -18], [140, -10]];
const FOOT_Z: V2[] = [[-75, 30], [-25, 31], [0, 22], [20, 16], [45, 6], [120, 0]];
const softplus = (t: number, k: number) => (t / k > 20 ? t : Math.log(1 + Math.exp(t / k)) * k);
const wob = (x: number, z: number) => Math.sin(x * 0.031 + z * 0.017) * 0.5 + Math.sin(x * 0.013 - z * 0.029 + 2) * 0.5;
export const VALLEY_Y = -250;
/** Yamaç: kayanın dibinden vadiye iner, dere yatağından sonra karşı yamaca çıkar */
export function terrainBase(x: number, z: number): number {
  const zf = table(FOOT_Z, x), foot = table(FOOT, x), d = z - zf;
  if (d < 0) return foot + Math.min(6, -d * 0.9);
  const flat = mix(66, 3, smooth(-78, -28, x)), y = foot - d * 0.1 - 0.72 * softplus(d - flat, 7) + wob(x * 2, z * 2) * Math.min(5, d * 0.05), bed = 400 + wob(x, 0) * 40;
  const far = VALLEY_Y + 0.66 * softplus(z - bed, 26) + (z > bed ? wob(x * 0.9, z) * Math.min(46, (z - bed) * 0.16) : 0), k = 14, m = Math.max(y, far); return m + k * Math.log(Math.exp((y - m) / k) + Math.exp((far - m) / k));
}
/** Yamacın patika, merdiven ve kapı sahanlığına göre düzeltilmiş hâli */
export function terrainY(x: number, z: number): number {
  let y = terrainBase(x, z);
  if (x < -14 && z < 120) {
    if (x < -24) { const g = Math.hypot(Math.max(0, -31 - x, x + 26), Math.max(0, (20.6 - z) * 9, z - 28.6)); y = mix(LANDING_Y - 0.6, y, smooth(1, 9, g)); }
    const p = onWay(PATH, x, z), s = onWay(STAIR, x, z), yol = () => { y = mix(p.y - 0.28, y, smooth(1.7, 15, p.d)); }, mer = () => { y = mix(s.y - 0.3, y, smooth(2.1, 13, s.d)); };
    if (p.d < s.d) { mer(); yol(); } else { yol(); mer(); }                                    // yakın olan son sözü söyler
  }
  return y;
}

/* ===================== duraklar ===================== */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: V3 }
const SRC = {
  wiki: { title: 'Wikipedia — Sumela Monastery', url: 'https://en.wikipedia.org/wiki/Sumela_Monastery' },
  belleten: { title: 'Belleten — Sümela Manastırı üzerine (Semavi Eyice, TTK)', url: 'https://www.belleten.gov.tr/tam-metin/3260/tur' },
  trt: { title: 'TRT World — Sumela Monastery', url: 'https://www.trtworld.com/article/12757391' },
  aa: { title: 'Anadolu Ajansı — Turkey reopens Sumela Monastery after 5-year restoration', url: 'https://aa.com.tr/en/culture/turkey-reopens-sumela-monastery-after-5-year-massive-restoration/2291792' },
  ntv: { title: 'NTV — Sümela Manastırı\'nın freskleri restorasyonla gün yüzüne çıkarılıyor', url: 'https://www.ntv.com.tr/n-life/gezi/galeri-sumela-manastirinin-freskleri-restorasyonla-gun-yuzune-cikariliyor,u9BwjydWNEObzCgb3F0CbA' },
  sabah: { title: 'Daily Sabah — Sümela Monastery reopened after 5-year restoration', url: 'https://www.dailysabah.com/turkey/sumela-monastery-in-turkeys-trabzon-reopened-after-5-year-restoration/news' },
};
const mk = (id: string, name: string, kicker: string, at: V2, mark: V3, text: string, source: Source, reach = 3): Spot => ({ id, name, kicker, at, reach, text, source, mark });
const at = (u: number, o: number, y: number): V3 => { const [x, z] = churchXZ(u, o); return [x, y, z]; };
export const SPOTS: Spot[] = [
  mk('kemer', 'Su kemeri', 'Su', [-56, 27.85], [-56, 6.2, 24.6],
    'Manastırın suyu, merdivenin yanında kayaya yaslanan bu kemerlerle taşınırdı. Restorasyonda tarihî su kemerleri, giriş ve merdivenler de onarıldı.', SRC.aa, 4.5),
  mk('vadi', 'Altındere Vadisi', 'Manzara', [-27.6, 27.2], [-28, 13.4, 29.2],
    'Manastır, Altındere Vadisi\'ni kaplayan ormanların yaklaşık 300 metre yukarısında, Karadağ\'ın sarp kaya yüzündeki bir oyuğa kurulmuştur. Vadiden bakınca kayaya asılı gibi görünür.', SRC.trt),
  mk('terk', 'Sessiz yıllar', 'Tarih', [-14.4, 7.2], [-15.6, 2.2, 6.6],
    'Manastır 1923\'te terk edildi. Uzun yıllar boş kalan yapılar bu dönemde büyük zarar gördü; fresklerin bir kısmı tahrip edildi.', SRC.wiki),
  mk('cesme', 'Kutsal su', 'Çeşme', [-13, 4], [-14.2, 1.7, 3.3],
    'Semavi Eyice\'nin anlattığına göre bu su bir kaynaktan çıkmaz; kayadan süzülüp damlayarak burada toplanır. Şifalı olduğuna inanıldığı için hem Hristiyan hem Müslüman halk manastırı ziyaret ederdi.', SRC.belleten, 2.4),
  mk('kurulus', 'Kuruluş rivayeti', 'Tarih', [-10.2, 6.4], [-9.6, 2, 7.4],
    'Rivayete göre manastırı MS 386\'da Atinalı iki keşiş, Barnabas ve Sophronios kurdu ve Meryem Ana\'ya adadı. Tarihçi Semavi Eyice, bu kuruluş efsanesinin sağlam bir dayanağı olmadığını belirtir; birçok Anadolu manastırının kuruluşu efsanelerde olduğundan daha geçtir.', SRC.belleten, 2.6),
  mk('restorasyon', 'Kayalar ve restorasyon', 'Bugün', [-8.2, 2.4], [-7, 2.1, 2.2],
    'Artan kaya düşmeleri nedeniyle manastır 2015\'te ziyarete kapatıldı. Restorasyonda 4 bin ton kaya temizlendi, kaya kütleleri sağlamlaştırıldı ve 300 metrelik yürüyüş yolu yenilendi. Manastır 2020\'de kısmen, 2021\'de avlusuyla birlikte yeniden açıldı.', SRC.sabah, 2.6),
  mk('fresk', 'Dış duvardaki freskler', 'Sanat', churchXZ(4, 2.6), at(4.4, 0.35, 3),
    'Fresklerin büyük bölümü 18. yüzyılın başlarına tarihlenir ve farklı dönemlerden üç katman hâlinde yapılmıştır; en alttaki katman en nitelikli olanıdır. Restorasyon sırasında "Son Akşam Yemeği" sahnesi de gün yüzüne çıkarıldı. (Oyundaki sahneler temsilî çizimdir.)', SRC.ntv, 2.4),
  mk('kilise', 'Kaya kilisesi', 'Kilise', churchXZ(5.6, -4), at(9.2, -4, 2.6),
    'Manastırın kalbi, doğal bir mağaranın ağzı duvarla kapatılarak yapılan kaya kilisesidir. Öteki yapılar, oyuğun içinde bu kilisenin çevresine zamanla eklenmiştir.', SRC.belleten, 3.2),
];
/** Başlangıç: ormandaki seyir düzlüğü, manastırın cephesine bakar */
export const START: { at: V2; yaw: number } = { at: [-57.5, 92], yaw: -0.5 };
export function nearestSpot(x: number, z: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { const d = Math.hypot(s.at[0] - x, s.at[1] - z); if (d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}
export const BOUNDS = { x0: -94, x1: -2, z0: -14, z1: 96 };
