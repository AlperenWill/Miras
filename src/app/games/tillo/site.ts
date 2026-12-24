/**
 * Siirt Tillo — İsmail Fakirullah Türbesi ve Kal'at-ül Üstad: "Işık Hadisesi" (kısa oyun). Saf veri (three.js'siz, test edilir).
 *
 * Eksenler: +x doğu, +z güney; (0,0) = 37.94910 K, 42.00980 D. y = 0 türbenin zemini. Arazi gerçek yükseklik verisinden, yollar ve bir
 * kısım ev OpenStreetMap'ten. Türbenin planı fotoğraflardan çıkarıldı; ölçüler tahmindir. Tepedeki duvar gerçek uzaklığında, 2,8 km doğudadır.
 *
 * Mekanik: ışık yolu üç halkadır. (1) Gün: güneş tepedeki duvarın penceresinden yalnız 21 Mart ve 23 Eylül çevresinde görünür.
 * (2) Kuledeki ayna ışığı türbeye çevirir. (3) Türbenin açık penceresi ışığın düştüğü yerde olmalıdır (1960'larda yeri değişti, 2011'de düzeltildi).
 * Ayna açısı ve pencere yerleri TEMSİLÎDİR. Belirsizlikler: docs/TILLO.md.
 */
import { boy } from '../shared/boy';
import veri from './arazi.json';
import { dec, n2, sample, sm } from '../shared/grid';
export type V2 = [number, number];
export type V3 = [number, number, number];
const { PI, abs, atan2, cos, hypot, max, min, sin, tan } = Math;
export const UZAK = dec(veri.uzak, 10), GENIS = dec(veri.genis, 10), ORTA = dec(veri.orta, 10), TEPE = dec(veri.tepe, 10);
/** Evler: merkez x, z, yarı boyutlar, açı (OpenStreetMap) */
export const EVLER = veri.ev as [number, number, number, number, number][];
export const YOLLAR = veri.yol as [number, V2[]][];
export function nearestOn(L: V2[], x: number, z: number): number {
  let d = Infinity; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1e-6, t = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / l)); d = min(d, boy(x - ax - vx * t, z - az - vz * t)); } return d;
}

/* ===================== türbe ===================== */
/** Büyük sekizgen: merkez, dış ve iç yarı genişlik, kat yükseklikleri */
export const OKT = { x: -5.3, z: 1.6, a: 4.7, ic: 3.8, h: 7.6, ust: 4.25, h2: 9.9 };
export const BAG = { x0: -0.6, x1: 4.5, z0: -0.4, z1: 4.8, h: 4.2 };
export const HOL = { x0: 4.5, x1: 12, z0: -1.2, z1: 6.8, h: 5, s: 4.3 };
export const ODA = { x0: 6.4, x1: 12, z0: 6.8, z1: 11.8, h: 4 };
export const KAPI = { z: 1.4, w: 1.4, h: 2.15 };
export const DUV = 0.9, ZEMIN = 0.15;
/** Doğu cephesinin dalgalı üst kenarı: kule tarafında yüksek, güneye doğru alçalır */
export const dalga = (z: number) => 4.3 + 1.9 * sm(6.6, 1.6, z);
export const KULE = { x: 10.9, z: -0.1, r0: 1.12, r1: 0.76, y0: 6.2, y1: 13, tepe: 16.2 };
/** Kulenin fenerindeki aynanın yeri */
export const AYNA: V3 = [KULE.x, 13.75, KULE.z];
/** Sandukalar: baş uçları batıda; TILSIM: İsmail Fakirullah'ınki */
export const SAND = { bas: -7.55, ayak: -5.15, zs: [-0.3, 0.68, 1.66, 2.63, 3.5], fakir: 3 };
export const RAY = { x0: -8.2, x1: -4.6, z0: -0.85, z1: 4 };
export const HEDEF: V3 = [SAND.bas, 1.95, SAND.zs[SAND.fakir]];

/* ===================== tepedeki duvar ===================== */
export const DUVAR = { x: 2824, z: 349, boy: 5.6, kalin: 1.1, h: 2.75, pen: { s: -0.25, w: 0.4, y: 1.75, h: 0.5 } };
const DL = hypot(DUVAR.x - KULE.x, DUVAR.z - KULE.z);
/** Duvardan türbeye bakan yön ve duvar boyunca (kuzeye) yön */
export const DN: V2 = [(KULE.x - DUVAR.x) / DL, (KULE.z - DUVAR.z) / DL], DU: V2 = [-DN[1], DN[0]];
/** Duvarın yerel eksenlerinden dünyaya: s duvar boyunca (artı: kuzey), q türbe tarafına */
export const dw = (s: number, q: number): V2 => { const k = DU[1] > 0 ? -1 : 1; return [DUVAR.x + DU[0] * s * k + DN[0] * q, DUVAR.z + DU[1] * s * k + DN[1] * q]; };
const DY = sample(ORTA, 4, 2), YAYLA = 162.4 - DY;
/** Taş duvarın durduğu düzlük: 30 m'lik yükseklik verisi uçurumu yumuşattığından kenar fotoğrafa göre dikleştirildi */
function tepeY(x: number, z: number) {
  const b = sample(TEPE, x, z) - DY, k = sm(70, 38, abs(z - DUVAR.z)); if (x < 2720 || x > 2880 || k <= 0) return b;
  const ucurum = DUVAR.x + 11 + 5 * n2(z / 17, 3), ust = YAYLA - 0.055 * (DUVAR.x - min(x, DUVAR.x)), t = sm(ucurum + 12, ucurum, x) * k * sm(2722, 2750, x); return b + max(0, ust - b) * t;
}
export function natural(x: number, z: number): number {
  if (x > 1800 && x < 3580 && abs(z) < 880) return tepeY(x, z);
  if (abs(x) < 1790 && abs(z) < 1790) { const b = sample(ORTA, x, z) - DY; if (abs(x - 3) > 60 || abs(z - 3) > 60) return b; const d = hypot(max(-14 - x, 0, x - 18.5), max(-8 - z, 0, z - 14)); return b * sm(0, 11, d); }
  return (abs(x) < 5900 && abs(z) < 5900 ? sample(GENIS, x, z) : sample(UZAK, x, z)) - DY;
}
/** Kayalık zeminin tabakalı girintileri (yalnız duvarın çevresi) */
export const KAYALIK = { x0: 2760, x1: 2860, z0: 300, z1: 400 };
export function kayalik(x: number, z: number) { const p = min(x - KAYALIK.x0, KAYALIK.x1 - x, z - KAYALIK.z0, KAYALIK.z1 - z); return natural(x, z) + (p <= 0 ? 0 : sm(0, 8, p) * (0.22 * Math.floor(2 * (n2(x / 6, z / 9) + n2(x / 2.4, z / 3.1) * 0.35)) / 2 + 0.05 * n2(x * 1.3, z * 1.3))) * sm(1.2, 3, hypot(x - DUVAR.x, (z - DUVAR.z) / 2.2)); }

/* ===================== güneş ve ışık yolu ===================== */
export const LAT = 37.949;
/** Türbeden bakınca doğu sırtının ufuk yüksekliği (derece; yükseklik verisinden) */
export const UFUK = 3;
export function declination(day: number) { const g = (2 * PI * (day - 1)) / 365; return ((0.006918 - 0.399912 * cos(g) + 0.070257 * sin(g) - 0.006758 * cos(2 * g) + 0.000907 * sin(2 * g) - 0.002697 * cos(3 * g) + 0.00148 * sin(3 * g)) * 180) / PI; }
/** Güneşin ufuktan (el derece) çıktığı yön, kuzeyden saat yönünde */
export function sunriseAzimuth(day: number, el = 0) { const r = PI / 180, d = declination(day) * r, p = LAT * r, e = el * r; return Math.acos(max(-1, min(1, (sin(d) - sin(p) * sin(e)) / (cos(p) * cos(e))))) / r; }
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function dateLabel(day: number) { let d = ((day - 1) % 365 + 365) % 365; for (let m = 0; m < 12; m++) { if (d < ML[m]) return `${d + 1} ${MONTHS[m]}`; d -= ML[m]; } return ''; }
export const dayOf = (month: number, date: number) => ML.slice(0, month - 1).reduce((a, b) => a + b, 0) + date;
/** Güneşin duvardaki pencereden kaç derece sapmış doğduğu (eksi: kuzeyde) */
export const sapma = (day: number) => sunriseAzimuth(day, UFUK) - sunriseAzimuth(dayOf(3, 21), UFUK);
export const duvardanGecer = (day: number) => abs(sapma(day)) < 0.7;
/** Türbenin doğu yüzündeki iki pencere yeri: yüzün ortasına göre kayma; 0 = 1960'lar, 1 = 2011 */
export const PENCERE = [{ s: -1.25, w: 0.62 }, { s: 0, w: 0.8 }] as const, PENC_Y = 6.1, PENC_H = 1.2, ESKI = 0, YENI = 1;
const YUZ = OKT.x + OKT.a, GELEN = atan2(DN[1], -DN[0]);
/** Aynanın ışığı kaç derece çevirdiği → türbe yüzünde düştüğü z */
export const isikZ = (cevir: number) => AYNA[2] + (AYNA[0] - YUZ) * tan(GELEN + (cevir * PI) / 180);
export const DOGRU = ((atan2(HEDEF[2] - AYNA[2], AYNA[0] - HEDEF[0]) - GELEN) * 180) / PI;
export const AYAR = { min: 0, max: 30, bas: 5 };
export type Sonuc = 'gun' | 'ayna' | 'pencere' | 'tamam';
/** Zincirin koptuğu ilk halka */
export function sonuc(day: number, cevir: number, win: number): Sonuc {
  if (!duvardanGecer(day)) return 'gun'; const z = isikZ(cevir) - OKT.z, p = PENCERE.findIndex((q) => abs(z - q.s) < q.w / 2 - 0.05);
  if (p < 0 || (p === ESKI && win === YENI)) return 'ayna'; if (p !== win) return 'pencere'; return p === YENI ? 'tamam' : 'pencere';
}

/* ===================== yürüyüş ===================== */
/** Türbenin önündeki döşemeyi çeviren alçak duvar (geçilmez) */
export const KORKULUK: V2[] = [[-12.4, -5.2], [-3, -6.5], [8, -6.5], [12, -6], [17.4, -1], [20, -1]];
/** Bahçe duvarları (OpenStreetMap) */
export const BAHCE: V2[][] = [[[-38.6, -33.6], [-28.4, -36.9], [-22.5, -26.6], [4.1, -25.2], [10.2, -24.7]], [[22.6, 18.6], [21.7, 31.9], [16.8, 32.8], [16.8, 42], [6.9, 43.6]]];
/** Kapının güneydoğusundaki çevrili mezarlar */
export const HAZIRE = { x0: 14.6, x1: 20.4, z0: 4.2, z1: 12.8 };
export const YOL: V2[] = [[20, 1.4], [28.3, 1.4], [57.3, 4.8], [86.4, 4.4], [98.1, 3.3], [118.4, 1.4], [128.4, 1.8]];
export const okt = (x: number, z: number) => max(abs(x - OKT.x), abs(z - OKT.z), (abs(x - OKT.x) + abs(z - OKT.z)) * Math.SQRT1_2);
const kut = (x: number, z: number, r: { x0: number; x1: number; z0: number; z1: number }, m: number) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;
/** 'iç': türbenin içinde, 'duvar': yapının kütlesinde, 'dış' */
export function bolge(x: number, z: number, m = 0.3): 'iç' | 'duvar' | 'dış' {
  if (okt(x, z) < OKT.ic - m && !kut(x, z, RAY, m)) return 'iç';
  if (x > HOL.x0 + 0.7 + m && x < HOL.x1 - DUV - m && z > HOL.z0 + DUV + m && z < HOL.z1 - DUV - m) return 'iç';
  if (x > BAG.x0 + m * 0.5 && x < BAG.x1 - m * 0.5 && z > 0.4 + m && z < 4 - m) return 'iç';
  if (x > -2 && x <= 0.5 && abs(z - OKT.z) < 0.75 - m) return 'iç';
  if (x > BAG.x1 - 1 && x < HOL.x0 + 1.4 && abs(z - 2.2) < 0.95 - m) return 'iç';
  if (x > HOL.x1 - 1.6 && x < HOL.x1 + 0.5 && abs(z - KAPI.z) < KAPI.w / 2 - m) return 'iç';
  if (okt(x, z) < OKT.a + m || kut(x, z, BAG, m) || kut(x, z, HOL, m) || kut(x, z, ODA, m)) return 'duvar'; return 'dış';
}
export const tepede = (x: number) => x > 1000;
export function walkable(x: number, z: number): boolean {
  if (tepede(x)) { if (x < 2788 || x > DUVAR.x + 8 || abs(z - DUVAR.z) > 24) return false; const q = (x - DUVAR.x) * DN[0] + (z - DUVAR.z) * DN[1], s = (x - DUVAR.x) * DU[0] + (z - DUVAR.z) * DU[1]; return !(q > -2.6 && q < 3.6 && abs(s) < 4.8); }
  if (x < -24 || x > 78 || z < -21 || z > 27) return false;
  const b = bolge(x, z); if (b !== 'dış') return b === 'iç';
  if (kut(x, z, HAZIRE, 0.4) || nearestOn(KORKULUK, x, z) < 0.5 || nearestOn(BAHCE[1], x, z) < 0.6 || kut(x, z, { x0: 1.6, x1: 6, z0: 5.2, z1: 7.8 }, 0.2)) return false;
  return true;
}
export const groundY = (x: number, z: number) => tepede(x) ? kayalik(x, z) : x > -10 && x < 12 && bolge(x, z, 0) === 'iç' ? ZEMIN : natural(x, z) + (nearestOn(YOL, x, z) < 2.1 ? 0.06 : 0.02);
export function slide(p: V2, dx: number, dz: number): V2 { let [x, z] = p; const n = Math.ceil(hypot(dx, dz) / 0.25) || 1; for (let i = 0; i < n; i++) { if (walkable(x + dx / n, z)) x += dx / n; if (walkable(x, z + dz / n)) z += dz / n; } return [x, z]; }

/* ===================== duraklar ===================== */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: V3 }
const SRC = {
  valilik: { title: 'Siirt Valiliği — Işık Hadisesi', url: 'https://www.siirt.gov.tr/isik-hadisesi' },
  ktb: { title: 'Siirt İl Kültür ve Turizm Müdürlüğü — Kal\'at-ül Üstad', url: 'https://siirt.ktb.gov.tr/TR-382549/kalatul-ustad-kalesi.html' },
  makale: { title: 'Çırak ve Yörük (2015) — Tillo ve ışık hadisesi', url: 'https://dergipark.org.tr/en/download/article-file/160434' },
  portal: { title: 'Türkiye Kültür Portalı — İsmail Fakirullah Türbesi', url: 'https://www.kulturportali.gov.tr/turkiye/siirt/gezilecekyer/smail-fakirullah-hazretleri' },
  tubitak: { title: 'TÜBİTAK — Üç asırlık Tillo ışık hadisesi', url: 'https://tubitak.gov.tr/tr/haber/uc-asirlik-tillo-isik-hadisesi-izleyenleri-buyuledi' },
};
const mk = (id: string, name: string, kicker: string, at: V2, mark: V3, text: string, source: Source, reach = 2.6): Spot => ({ id, name, kicker, at, reach, text, source, mark });
const [dx, dz] = dw(0, 5.4);
export const SPOTS: Spot[] = [
  mk('turbe', 'İsmail Fakirullah Türbesi', 'Türbe', [15.4, 1.4], [12.5, 3.3, 1.4],
    'Biri büyük, ikisi küçük üç kubbeli türbeyi İbrahim Hakkı, 1734\'te ölen hocası İsmail Fakirullah için yaptırdı. Büyük sekizgen bölümde sandukalar durur; küçük oda ve sofa ona eklenir. Işık Hadisesi 2015\'te UNESCO Dünya Mirası Geçici Listesi\'ne girdi.', SRC.portal, 3),
  mk('kule', 'Işık kulesi', 'Düzeneğin ikinci halkası', [14.6, -2.4], [13.2, 2.4, -1.5],
    'Sekizgen gövdeli kule kaynaklarda yaklaşık 10 metre olarak geçer. Tepeden gelen ışık kulenin penceresine ulaşır, içerideki ayna ya da mercek onu türbenin penceresine çevirir. Düzeneğin özgün parçaları günümüze ulaşmadı; nasıl çalıştığı anlatılardan ve denemelerden biliniyor.', SRC.valilik, 2.4),
  mk('fakirullah', 'İsmail Fakirullah\'ın sandukası', 'Işığın vardığı yer', [-3.9, 2.9], [-4.6, 1.5, 2.63],
    'Üzerindeki levhada doğumu hicrî 1067, vefatı hicrî 1146 (1734) yazar. Oyma ahşap sandukanın baş ucunda kavuk biçimli bir topuz vardır. Yılda iki sabah kuleden dönen ışık bu baş ucuna düşer ve birkaç dakika kalır.', SRC.valilik, 1.5),
  mk('ibrahimhakki', 'İbrahim Hakkı Erzurumi', 'Düzeneği kuran bilgin', [-3.9, 0.4], [-4.6, 1.5, 0.4],
    'Marifetname\'nin yazarı İbrahim Hakkı da hocasının yanında yatar. Kendisine şu söz yakıştırılır: "Yeni yılda doğan güneş, ilk olarak hocamın başucunu aydınlatmazsa ben o güneşi neyleyeyim."', SRC.makale, 1.5),
  mk('duvar', 'Kal\'at-ül Üstad', 'Düzeneğin ilk halkası', [dx, dz], [dx + 1, 0, dz],
    'Türbenin yaklaşık 3 kilometre doğusunda, Botan vadisine bakan tepede harçsız örülmüş bir taş duvar. Ortasında 40 × 50 santimlik bir pencere vardır. Gün doğarken duvar türbeyi gölgede bırakır; ilk ışık yalnızca bu pencereden geçer.', SRC.ktb, 3),
];
SPOTS[4].mark[1] = groundY(dx, dz) + 2.6;
export const CARD_WIN = { id: 'pencere', name: 'Yeri değişen pencere', kicker: '1960\'lar → 2011',
  text: '1960\'lardaki onarımda türbenin penceresinin yeri değişti ve ışık içeri giremez oldu. 23 Eylül 2011\'de TÜBİTAK ile üniversitelerden bir kurul, dönen ışığın duvara vurduğu yere yeni bir pencere açtırdı. (Oyundaki pencere yerleri temsilîdir.)', source: SRC.makale };
export const CARD_LIGHT = { id: 'isik', name: 'Işık Hadisesi', kicker: '21 Mart · 23 Eylül',
  text: 'Duvar, kule, türbe: güneşin ilk ışığı üç duraktan geçip İsmail Fakirullah\'ın sandukasının baş ucunu aydınlattı. Olay gece ile gündüzün eşitlendiği günlerde yaklaşık beş dakika sürer; hava bulutluysa görülemez.', source: SRC.valilik };
export const START: { at: V2; yaw: number } = { at: [44, 2.6], yaw: PI / 2 };
export const TEPE_BAS: { at: V2; yaw: number } = { at: dw(1.6, 13), yaw: atan2(DN[0], DN[1]) };
export const TURBE_BAS: { at: V2; yaw: number } = { at: [17.6, 1.4], yaw: PI / 2 };
export function nearestSpot(x: number, z: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { const d = hypot(s.at[0] - x, s.at[1] - z); if (d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}
