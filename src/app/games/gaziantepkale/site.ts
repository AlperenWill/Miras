/**
 * Gaziantep Kalesi — "Buluntuyu Katmanına Yerleştir" (kısa oyun). Saf veri (three.js'siz, test edilir).
 *
 * Eksenler gerçek yönlerdir: +x doğu, +z güney; (0,0) = 37.066463 K, 37.383202 D. y = 0 höyüğün üstündeki düzlük (yaklaşık 860 m).
 * Sur ve burçların planı OpenStreetMap'ten, tepedeki yürüyüş yolu ve duvar kalıntıları drone fotoğrafından perspektif düzeltmesiyle
 * çıkarıldı (birkaç metre yanılma payı). Yükseklikler fotoğraflardan tahmindir. Belirsizlikler: docs/GAZIANTEP-KALE.md.
 *
 * Mekanik: beş buluntunun her biri, höyüğün kesitinde ait olduğu döneme yerleştirilir. Buluntuların oyundaki yerleri TEMSİLÎDİR.
 */
import veri from './arazi.json';
import { dec, sample, sm } from '../shared/grid';
export type V2 = [number, number];
export type V3 = [number, number, number];
const { abs, hypot, max, min, floor } = Math;
export const UZAK = dec(veri.uzak, 10), GENIS = dec(veri.genis, 10), ORTA = dec(veri.orta, 10);
export const EVLER = veri.ev as [number, number, number, number, number][];
export const YOLLAR = veri.yol as [number, V2[]][];
const seg = (x: number, z: number, a: V2, b: V2) => { const vx = b[0] - a[0], vz = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1e-6))); return hypot(x - a[0] - vx * t, z - a[1] - vz * t); };
export const nearestOn = (L: V2[], x: number, z: number) => { let d = Infinity; for (let i = 1; i < L.length; i++) d = min(d, seg(x, z, L[i - 1], L[i])); return d; };
export const icinde = (P: V2[], x: number, z: number) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) c = !c; } return c; };
const kapali = (P: V2[]): V2[] => [...P, P[0]];

/* ===================== surlar ===================== */
/** Sur çizgisi (dış yüz), saat yönünde */
export const SUR: V2[] = [[-39.1, -2.2], [-37.1, -15.4], [-31.7, -23.5], [-23.9, -35.3], [-15.5, -44.7], [-10, -48.2], [-0.6, -53.1], [5.4, -51.1], [16.6, -45.9], [26.9, -41.8], [40.9, -30.9], [44.3, -26.1], [49.3, -15.2], [53.8, -7.5], [56.4, -2.9], [61.2, 4.6], [65.2, 14.5], [70.8, 28.4], [71.4, 33.1], [71.2, 46.8], [64.9, 57.8], [44.3, 71.3], [36.1, 71.3], [12.8, 74.3], [4.9, 73.7], [-12.9, 72.4], [-22, 70.2], [-35.1, 62.8], [-43, 48.4], [-42.8, 35.5], [-44.1, 35.5], [-51.1, 19.9], [-41.9, 9.9], [-36.2, -0.6]];
const SURK = kapali(SUR);
export const SUR_KALIN = 2.4, SUR_UST = 3.2, BURC_UST = 5.6;
/** Burçların dışa bakan köşeleri; iç yüz surun 3 m içindedir */
export const BURCLAR: V2[][] = [
  [[-39.1, -2.2], [-44.7, -5.2], [-42.1, -10.8], [-37.1, -15.4]], [[-23.9, -35.3], [-28.5, -38.6], [-21.9, -47.8], [-15.5, -44.7]], [[-0.6, -53.1], [4.8, -53.6], [5.4, -51.1]],
  [[16.6, -45.9], [17.8, -46.9], [21.8, -48.8], [25, -47.2], [26.9, -44], [26.9, -41.8]], [[40.9, -30.9], [43.2, -32.2], [46.4, -27.4], [44.3, -26.1]], [[53.8, -7.5], [56.8, -8.9], [59.5, -4.3], [56.4, -2.9]],
  [[71.2, 46.8], [72, 50.2], [73.8, 54.6], [71.7, 57.6], [64.9, 57.8]], [[44.3, 71.3], [43.7, 73.8], [37.4, 74.8], [36.1, 71.3]], [[12.8, 74.3], [10.3, 78.1], [5.1, 77.3], [4.9, 73.7]],
  [[-12.9, 72.4], [-15.9, 77], [-22.5, 74.3], [-22, 70.2]], [[-35.1, 62.8], [-38.4, 64.4], [-42.6, 62.5], [-44, 58.2], [-42.6, 51.5], [-43, 48.4]],
];
/** İç köşelerle kapanan burç çokgeni */
export const burcCokgen = (B: V2[], ic = 3.2): V2[] => { const a = B[0], b = B[B.length - 1], l = hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (!icinde(SUR, (a[0] + b[0]) / 2 + nx * 2, (a[1] + b[1]) / 2 + nz * 2)) { nx = -nx; nz = -nz; } return [...B, [b[0] + nx * ic, b[1] + nz * ic], [a[0] + nx * ic, a[1] + nz * ic]]; };
const BC = BURCLAR.map((b) => burcCokgen(b));
/** Hendeğin dış kıyısı: höyüğün eteği */
export const ETEK: V2[] = [[-23.4, -101], [26, -101], [58.2, -77], [75.3, -56.9], [96.6, 11.1], [91.9, 45.2], [73, 73.5], [63.2, 83.9], [34.6, 94.3], [-10.9, 97], [-53.3, 85.5], [-87.5, 63.4], [-87.7, 41.7], [-93.6, -10.1], [-77.1, -59.6], [-61.7, -89]];
const ETEKK = kapali(ETEK);
const HENDEK: V2[] = [[-86.5, 24], [-86.5, 41.7], [-86, 62.4], [-53, 84.5], [-10.9, 96], [34.6, 93.3], [54, 86]];

/* ===================== giriş yolu ===================== */
/** Kapı: dış yüzün ortası; a içeri, b sola */
export const KAPI = { x: -46.5, z: 14.9 }, DA: V2 = [0.7365, 0.6765], DB: V2 = [0.6765, -0.7365];
export const yerel = (x: number, z: number): V2 => [(x - KAPI.x) * DA[0] + (z - KAPI.z) * DA[1], (x - KAPI.x) * DB[0] + (z - KAPI.z) * DB[1]];
export const dunya = (a: number, b: number): V2 => [KAPI.x + a * DA[0] + b * DB[0], KAPI.z + a * DA[1] + b * DB[1]];
export const ALT = -7;
/** Kapı içindeki geçitler (yerel a, b): koridor, yıldız tonozlu kavşak, sola çıkan rampa, düz giden galeri */
export const GEC = { kor: { a0: 0.9, a1: 13, b: 2.2 }, kav: { a0: 13, a1: 17.4, b: 2.2 }, ram: { a0: 13.5, a1: 16.9, b0: 2.2, b1: 18.6, ac: 8.4 }, gal: { a0: 17.4, a1: 41, b: 2.7 } };
/** Rampa: 2,2 → 17 arasında 40 basamak */
export const rampaY = (b: number) => ALT + (-ALT * floor(max(0, min(40, (b - 2.8) / 0.355)))) / 40;
/** Kaya merdiveni ve sarnıç */
export const TUN = { x: -8, z: -6, d: [-0.5, -0.866] as V2, w: 1.2, inis: 11.4, son: 18, oda: 25, r: 3.6, alt: -7, ac: 5.2 };
export const tunYerel = (x: number, z: number): V2 => [(x - TUN.x) * TUN.d[0] + (z - TUN.z) * TUN.d[1], (x - TUN.x) * -TUN.d[1] + (z - TUN.z) * TUN.d[0]];
export const tunDunya = (s: number, t: number): V2 => [TUN.x + s * TUN.d[0] - t * TUN.d[1], TUN.z + s * TUN.d[1] + t * TUN.d[0]];
export const tunY = (s: number) => (TUN.alt * floor(max(0, min(38, s / 0.3)))) / 38;

export const KOPRU = { x0: -96.5, x1: -76.5, z: 34, w: 1.7, y: -23.4 };
export const MER = { x: -71.5, z: 27, d: [0.358, -0.934] as V2, w: 2.7, l: 32.1, y0: -23.4, y1: -8.6 };
export const merYerel = (x: number, z: number): V2 => [(x - MER.x) * MER.d[0] + (z - MER.z) * MER.d[1], (x - MER.x) * -MER.d[1] + (z - MER.z) * MER.d[0]];
export const merDunya = (s: number, t: number): V2 => [MER.x + s * MER.d[0] - t * MER.d[1], MER.z + s * MER.d[1] + t * MER.d[0]];
/** Üç kol, iki sahanlık: her kolda 30 basamak */
export function merY(s: number) { let y = 0; for (let k = 0; k < 3; k++) y += floor(max(0, min(30, (s - k * 11.55) / 0.3)) + 1e-6) / 90; return MER.y0 + (MER.y1 - MER.y0) * y; }
export const ALTMEYDAN: V2[] = [[-77.5, 38], [-77.5, 29.5], [-75.6, 24.6], [-68.4, 26.6], [-68.2, 32], [-70, 38]];
export const AVLU: V2[] = [[-54, 16.8], [-56.6, -1.2], [-62.3, -3.4], [-63.6, -4.4], [-57.6, -7.6], [-44.8, -5.2], [-39.3, -2.2], [-36.4, -0.5], [-42.1, 9.9], [-51.3, 19.9]];
export const avluY = (x: number, z: number) => { const a = yerel(x, z)[0]; return a > -1.3 ? ALT : a > -1.7 ? ALT - 0.17 : a > -2.1 ? ALT - 0.34 : MER.y1 + 1.1 * max(0, min(1, (a + 19) / 15)); };

/* ===================== tepe ===================== */
export const HALKA: V2[] = [[-8.9, 57.3], [2.9, 62.8], [13.4, 61.6], [33.6, 60.6], [53.7, 52.8], [65.2, 38.9], [64.4, 28.3], [59.6, 17.6], [55, 8.2], [49.2, 0.4], [39.5, -10.3], [31.3, -20.7], [25, -32.2], [12.7, -38.6], [-1.6, -44.6], [-2.6, -37.1]];
export const CAPRAZ: V2[] = [[-8.9, 57.3], [-3.4, 30.7], [-2.7, 14.5], [16, 11.4], [18.5, -10.4], [21.8, -20.8], [25, -32.2]];
export const CIKIS: V2[] = [dunya(15.2, 18.3), dunya(15.2, 21.5), [-14, 11.6], [-2.7, 14.5]];
export const INIS: V2[] = [[-8, -5.4], [-5.8, -1.6], [-4.4, 6], [-2.7, 14.5]];
export const GUVERTE = [HALKA, CAPRAZ, CIKIS, INIS], GW = 1.5;
export const guverteU = (x: number, z: number) => min(...GUVERTE.map((L) => nearestOn(L, x, z)));
/** Alçak duvar: iki uç, yükseklik, kalınlık */
export type Duvar = [number, number, number, number, number, number];
const kalinti = (): Duvar[] => {
  const L: Duvar[] = [], put = (x0: number, z0: number, x1: number, z1: number, h: number, t = 0.7) => L.push([x0, z0, x1, z1, h, t]);
  // güneydeki uzun sıra: bölme duvarlarıyla odalar
  put(56.2, 36.8, -0.6, 55.9, 0.75); put(56.2, 33.6, -1.7, 49.4, 0.6); for (let i = 0; i <= 15; i++) { const t = i / 15; put(56.2 - 56.8 * t, 36.8 + 19.1 * t, 56.2 - 57.9 * t, 33.6 + 15.8 * t, 0.55, 0.6); }
  for (const [a, b, c, d] of [[56, 22.6, 32.2, 25.2], [36.8, 9.7, 23.4, 9.3], [32.2, 25.2, 30.3, 1.1], [36.7, 36.8, 22.2, 41], [23.5, 35.1, 23.5, 20.1], [22.2, 41, 21.1, 35], [30.6, 11.5, 21, 10.5]]) put(a, b, c, d, 0.6);
  // sütun kaideli uzun yapı (17,5 × 6 m)
  { const x0 = 38.6, x1 = 44.6, z0 = 3, z1 = 20.5; put(x0, z0, x1, z0, 0.9, 0.8); put(x0, z1, x1, z1, 0.9, 0.8); put(x1, z0, x1, z1, 0.9, 0.8); put(x0, z0, x0, 10.6, 0.9, 0.8); put(x0, 12.6, x0, z1, 0.9, 0.8); }
  // mescit: kıble duvarı güneyde
  { const x0 = 3.5, x1 = 15.5, z0 = 21, z1 = 29.5; put(x0, z1, x1, z1, 1.5, 0.9); put(x0, z0, x0, z1, 1, 0.8); put(x1, z0, x1, z1, 1, 0.8); put(x0, z0, 8.3, z0, 0.8, 0.8); put(10.5, z0, x1, z0, 0.8, 0.8); }
  return L;
};
/** Hamam (yerel eksende): giriş, soğukluk, sıcaklık, hela */
export const HAMAM = { a0: 5.6, a1: 10.2, b0: 15.2, giris: 4.2, sog: 4.1, sic: 3.1 };
const hamamD = (): Duvar[] => { const L: Duvar[] = [], { a0, b0 } = HAMAM, put = (p: number, q: number, r: number, s: number, h = 1.5) => { const A = dunya(p, q), B = dunya(r, s); L.push([...A, ...B, h, 0.55]); };
  const a1 = a0 + 4.6, b1 = b0 + 4.6, b2 = b1 + 4.4, b3 = b2 + 3.6; put(a0, b0, a0, b3); put(a1, b0, a1, b0 + 1.4); put(a1, b0 + 2.7, a1, b2); put(a0, b0, a1, b0); put(a0, b1, a0 + 1.6, b1); put(a0 + 2.9, b1, a1, b1); put(a0, b2, a0 + 0.8, b2); put(a0 + 2, b2, a1, b2); put(a0 + 3.6, b2, a0 + 3.6, b3); put(a0, b3, a0 + 3.6, b3); return L; };
const KES = (D: Duvar): Duvar[] => { const [a, b, c, d, h, t] = D, n = max(1, Math.round(hypot(c - a, d - b) / 0.5)), P: Duvar[] = []; let s = -1; for (let i = 0; i <= n; i++) { const k = (i + 0.5) / n, acik = i < n && guverteU(a + (c - a) * k, b + (d - b) * k) > GW + 0.75; if (acik && s < 0) s = i; if (!acik && s >= 0) { P.push([a + ((c - a) * s) / n, b + ((d - b) * s) / n, a + ((c - a) * i) / n, b + ((d - b) * i) / n, h, t]); s = -1; } } return P; };
export const TEMEL: Duvar[] = kalinti().flatMap(KES), HAMAMD = hamamD();
const ENGEL: Duvar[] = [...TEMEL, ...HAMAMD];
const uzak = ([p, q, r, s]: Duvar, x: number, z: number) => x < min(p, r) - 1 || x > max(p, r) + 1 || z < min(q, s) - 1 || z > max(q, s) + 1;
/** Sütun kaideleri, direkler, heykel ve sergi ayakları: x, z, yarıçap */
export const KAIDE: V2[] = [0, 1, 2, 3, 4].map((i) => [41.6, 5.8 + i * 3]);
/** Çelik direkli beyaz koruma çatıları: merkez, boy yönü, yarı boy, yarı en, saçak ve tepe yüksekliği */
export interface Barinak { c: V2; u: V2; l: number; w: number; y: number; t: number }
export const BARINAK: Barinak[] = [
  { c: [-7, -7], u: [0.385, -0.923], l: 13, w: 7.6, y: 3.6, t: 6 }, { c: [-24.4, -10.4], u: [-0.905, -0.425], l: 9.4, w: 6, y: 3.2, t: 5 },
  { c: [62.1, 24.9], u: [0.264, 0.965], l: 7.7, w: 3.5, y: 3, t: 4.1 }, { c: [-15.3, -33.3], u: [-0.59, 0.805], l: 11, w: 4, y: 3, t: 3.4 }, { c: dunya(15.2, 11.6), u: DB, l: 6.4, w: 3.1, y: 2.9, t: 3.9 },
];
export const DIREK = BARINAK.flatMap(({ c, u, l, w }) => [-0.92, -0.31, 0.31, 0.92].flatMap((p) => [-1, 1].map((q): V2 => [c[0] + u[0] * l * p - u[1] * (w - 0.35) * q, c[1] + u[1] * l * p + u[0] * (w - 0.35) * q]))).filter(([x, z]) => { const [s, t] = tunYerel(x, z), [a, b] = yerel(x, z); return !(s > -2 && s < 7 && abs(t) < 1.9) && !(a > 13 && a < 17.4 && b > 8 && b < 21) && guverteU(x, z) > GW + 0.3 && !(a > HAMAM.a0 - 0.6 && a < HAMAM.a0 + 5.4 && b > HAMAM.b0 - 0.6 && b < HAMAM.b0 + 13); });
export const ACMA = { x0: 17.4, x1: 24.6, z0: 64.2, z1: 68.4, y: -2.6 };

/* ===================== zemin ===================== */
const ham = (x: number, z: number) => (abs(x) < 1590 && abs(z) < 1590 ? sample(ORTA, x, z) : abs(x) < 5900 && abs(z) < 5900 ? sample(GENIS, x, z) : sample(UZAK, x, z));
const uz = (P: V2[], x: number, z: number) => (icinde(P, x, z) ? 0 : nearestOn(kapali(P), x, z));
/** Surun dışındaki arazi: gerçek yükseklik + höyük yamacı + hendek + giriş yolu */
export function natural(x: number, z: number): number {
  let y = ham(x, z); if (abs(x) > 135 || abs(z) > 135) return y;
  if (icinde(ETEK, x, z)) { const d1 = icinde(SUR, x, z) ? 0 : nearestOn(SURK, x, z), d2 = nearestOn(ETEKK, x, z), t = d1 / (d1 + d2 + 1e-6); y = -7.2 + (min(y, -11) + 7.2) * t ** 0.9; }
  y -= 6.5 * sm(10, 4.5, nearestOn(HENDEK, x, z)) * sm(20, 30, z);
  // yol yalnız batıdadır
  if (x < -30 && z > -30 && z < 60) {
    const [s, t] = merYerel(x, z), ds = max(0, -s, s - MER.l), dm = hypot(ds, max(0, abs(t) - MER.w)); y += (merY(max(0, min(MER.l, s))) - 0.35 - y) * sm(5, 0.7, dm);
    y += (KOPRU.y - 0.1 - y) * sm(4, 0.3, uz(ALTMEYDAN, x, z)); y += (avluY(x, z) - 0.1 - y) * sm(5, 0.6, uz(AVLU, x, z));
    if (x < -95) y += (KOPRU.y - y) * sm(9, 2, nearestOn([[-118, 31.5], [-95.5, 34]], x, z)) * sm(-122, -112, x);
  }
  return y;
}
/** Oyuncunun katı: 0 açık hava, 1 kapı geçitleri ve galeri, 2 kaya tüneli */
export const kat = { k: 0 };
const gecit = (a: number, b: number, m: number) => (a > -0.6 && a < GEC.kor.a1 + m && abs(b) < (a < 1.4 ? 1.25 : a < GEC.kor.a0 + 1.2 ? 1.3 : GEC.kor.b) - m) || (a > GEC.kav.a0 - m && a < GEC.kav.a1 - m && b > -GEC.kav.b + m && b < GEC.kav.b + m) || (a > GEC.ram.a0 + m && a < GEC.ram.a1 - m && b > 0 && b < GEC.ram.b1) || (a > GEC.kav.a1 - m - 0.1 && a < GEC.gal.a0 + 0.9 && abs(b) < 1.5 - m) || (a > GEC.gal.a0 + 0.5 && a < GEC.gal.a1 - m && abs(b) < GEC.gal.b - m && !(a > 23.6 && a < 37.6 && abs(b) > GEC.gal.b - 0.75));
const tunel = (s: number, t: number, m: number) => (s > -0.6 && s < TUN.son + m + 0.1 && abs(t) < TUN.w - m * 0.7) || (s > TUN.son + m && s < TUN.oda - m && abs(t) < TUN.r - m && !havuz(s, t, 0.3));
/** İki sarnıç havuzu, tünelin iki yanında */
export const havuz = (s: number, t: number, m = 0) => s > TUN.son + 1 - m && s < TUN.oda - 0.5 + m && abs(t) > 1 - m && abs(t) < TUN.r;
export function katGuncelle(x: number, z: number) {
  const [a, b] = yerel(x, z), [s, t] = tunYerel(x, z);
  if (kat.k === 0) { if ((a > 0.2 && a < 1.6 && abs(b) < 1.4) || (a > GEC.ram.a0 && a < GEC.ram.a1 && b > 16.4 && b < 17.6)) kat.k = 1; else if (s > 0.3 && s < 1.5 && abs(t) < TUN.w) kat.k = 2; }
  else if (kat.k === 1) { if (a < 0.1 || (b > 17.8 && a > 12)) kat.k = 0; } else if (s < 0.1) kat.k = 0;
}
/** Üstte açık kalan boşluklar: rampa kuyusu ve kaya merdiveni */
export const bosluk = (x: number, z: number, m = 0) => { const [a, b] = yerel(x, z), [s, t] = tunYerel(x, z); return (a > GEC.ram.a0 - m && a < GEC.ram.a1 + m && b > GEC.ram.ac - m && b < 17.3) || (s > 0 && s < TUN.ac + m && abs(t) < TUN.w + m) || (x > ACMA.x0 - m && x < ACMA.x1 + m && z > ACMA.z0 - m && z < ACMA.z1 + m); };
export const BUL_KAIDE: V2[] = [];
function tepe(x: number, z: number, m: number) {
  if (!icinde(SUR, x, z)) return false; const ds = nearestOn(SURK, x, z); if (ds < SUR_KALIN + m || (ds < 9 && BC.some((P) => uz(P, x, z) < m))) return false;
  const [a, b] = yerel(x, z); if (a < 6.4 + m && abs(b) < 7 + m) return false;
  if (bosluk(x, z, m + 0.12)) { const [s, t] = tunYerel(x, z); if (!((a > GEC.ram.a0 + m && a < GEC.ram.a1 - m && b > 16.4) || (s < 1.4 && s > -1 && abs(t) < TUN.w - m * 0.7))) return false; }
  if (ENGEL.some((d) => !uzak(d, x, z) && seg(x, z, [d[0], d[1]], [d[2], d[3]]) < d[5] / 2 + m * 0.7)) return false;
  return !KAIDE.some(([p, q]) => hypot(x - p, z - q) < 0.45 + m) && ![...DIREK, ...BUL_KAIDE].some(([p, q]) => hypot(x - p, z - q) < 0.25 + m);
}
export const yolda = (x: number, z: number, m: number) => { const [s, t] = merYerel(x, z); return (x > -117 && x < KOPRU.x0 + 0.5 && abs(z - 31.5 - (x + 118) * 0.111) < 4 - m) || (x > KOPRU.x0 - 0.5 && x < KOPRU.x1 + 0.3 && abs(z - KOPRU.z) < KOPRU.w - m) || ic(ALTMEYDAN, x, z, m) || (s > -1 && s < MER.l + 1.2 && abs(t) < MER.w - m) || (ic(AVLU, x, z, m) && !AYAK.some(([p, q, r]) => hypot(x - p, z - q) < r + m)); };
const ic = (P: V2[], x: number, z: number, m: number) => icinde(P, x, z) && nearestOn(kapali(P), x, z) > m;
/** Avludaki heykel sekisi, servi ve taş gülleler */
export const SEKI: V2[] = [[-54.6, -5.6], [-49.6, -4.2], [-44.4, -2.6], [-41.2, 1.2]];
const AYAK: [number, number, number][] = [...SEKI.map(([x, z]): [number, number, number] => [x, z, 1]), [...dunya(-1.6, 2.6), 0.45], [...dunya(-1.6, -2.6), 0.45], [...dunya(-2.6, 5.4), 0.5], [...dunya(-2.4, -5.2), 0.5]];
export function walkable(x: number, z: number): boolean {
  const m = 0.3, [a, b] = yerel(x, z);
  if (kat.k === 1) return gecit(a, b, m); if (kat.k === 2) { const [s, t] = tunYerel(x, z); return tunel(s, t, m); }
  if (a > -0.7 && a < 1.6 && abs(b) < 0.95) return true;
  return yolda(x, z, m) || tepe(x, z, m);
}
export function groundY(x: number, z: number): number {
  const [a, b] = yerel(x, z), [s, t] = tunYerel(x, z);
  if (kat.k === 1) return b > 2.3 && a > 12 ? rampaY(b) : ALT; if (kat.k === 2) return tunY(s);
  if (a > -1.3 && a < 2 && abs(b) < 1.4) return ALT;
  if (icinde(SUR, x, z)) return a > GEC.ram.a0 && a < GEC.ram.a1 && b > 15 && b < 17.3 ? rampaY(b) : s > 0 && s < 2 && abs(t) < TUN.w ? tunY(s) : guverteU(x, z) < GW ? 0.14 : 0;
  if (icinde(AVLU, x, z)) return avluY(x, z); const [p, q] = merYerel(x, z); if (p > -0.2 && p < MER.l + 1 && abs(q) < MER.w + 0.3) return merY(p);
  if (x > KOPRU.x0 - 0.5 && x < -67) return KOPRU.y; return natural(x, z);
}
export function slide(p: V2, dx: number, dz: number): V2 { let [x, z] = p; const n = Math.ceil(hypot(dx, dz) / 0.12) || 1; for (let i = 0; i < n; i++) { if (walkable(x + dx / n, z)) x += dx / n; if (walkable(x, z + dz / n)) z += dz / n; katGuncelle(x, z); } return [x, z]; }

/* ===================== buluntular ===================== */
export interface Katman { id: string; ad: string; tarih: string; renk: string }
/** Kesitte üstten alta: en yeni üstte */
export const KATMANLAR: Katman[] = [
  { id: 'osmanli', ad: 'Osmanlı', tarih: '1516 sonrası', renk: '#d9b98c' }, { id: 'memluk', ad: 'Memlûk', tarih: '1277 – 1516', renk: '#c79f6d' }, { id: 'bizans', ad: 'Bizans', tarih: '6. yüzyıl', renk: '#ab8157' },
  { id: 'roma', ad: 'Roma', tarih: '2. – 4. yüzyıl', renk: '#8f6a49' }, { id: 'hoyuk', ad: 'Höyük', tarih: 'MÖ 4. – 3. binyıl', renk: '#6f523c' },
];
export interface Buluntu { id: string; name: string; at: V2; mark: V3; kat: string; k: number; soru: string; ipucu: string; text: string; source: Source }
export interface Source { title: string; url: string }
const SRC = {
  tm: { title: 'Türkiye Müzeleri — Gaziantep Kalesi', url: 'https://turkishmuseums.com/museum/detail/2049-gaziantep-kalesi/2049/1' },
  ans: { title: 'Türkiye Turizm Ansiklopedisi — Gaziantep Kalesi (Demirel, 2020)', url: 'https://turkiyeturizmansiklopedisi.com/gaziantep-kalesi' },
  hyp: { title: 'Yamaç (Hypogea 2023) — Castle of Gaziantep: tunnels, dwellings, excavations and earthquakes', url: 'https://www.researchgate.net/publication/374422498_Castle_of_Gaziantep_Turkiye_Tunnels_Dwellings_Excavations_and_Earthquakes' },
  cnn: { title: 'CNN Türk (3 Aralık 2025) — Kalenin restorasyonu tamamlandı', url: 'https://www.cnnturk.com/yerel-haberler/gaziantep/asrin-felaketinde-hasar-goren-gaziantep-kalesinin-restorasyonu-tamamlandi-2367410' },
};
const [TX, TZ] = dunya(15.2, -1.2), [KX, KZ] = dunya(-3.4, 3.3);
export const BULUNTULAR: Buluntu[] = [
  { id: 'kitabe', name: 'Kapı kitabesi', at: [KX, KZ], mark: [dunya(-1.1, 3.1)[0], -5.2, dunya(-1.1, 3.1)[1]], kat: 'osmanli', k: 0, soru: 'Üstünde Kanuni Sultan Süleyman\'ın adı ve 1557 yılı okunan yazıt', ipucu: 'Kanuni 1520–1566 arasında padişahtı.', source: SRC.tm,
    text: 'Ana kapı ile köprünün iki yanındaki burçlar 1557\'de Kanuni Sultan Süleyman döneminde yeniden yapıldı; bunu kapıdaki yazıt anlatır. Haberlere göre yazıtların asılları onarım sırasında müzeye taşındı.' },
  { id: 'tonoz', name: 'Tonoz taşı', at: [TX, TZ], mark: [dunya(16.4, -1.6)[0], ALT + 1.25, dunya(16.4, -1.6)[1]], kat: 'bizans', k: 1, soru: 'Tepenin güneyini düzleştirmek için kurulan kemerli, tonozlu galerilerden bir taş', ipucu: 'Kaleye bugünkü biçimini İmparator Justinianus\'un (527–565) çağı verdi.', source: SRC.tm,
    text: '6. yüzyılda, Justinianus döneminde tepenin güney yanı kemerli ve tonozlu galerilerle yükseltilip düzleştirildi. Kale, düzensiz yuvarlak biçimini ve burçlu surunu bu dönemde aldı.' },
  { id: 'sunak', name: 'Yazılı sunak', at: [-7.2, 17.6], mark: [-8.4, 1.75, 18.4], kat: 'roma', k: 0, soru: 'Kireçtaşı sunak: üstünde Yunanca "Büyük Zeus\'a" yazıyor', ipucu: 'Zeus\'a adak, Hristiyanlıktan önceki imparatorluk çağının işidir.', source: SRC.hyp,
    text: '2003 kazılarında iki sunak bulundu; kireçtaşı olanın üstünde "Büyük Zeus\'a" adağı okunur. Roma çağında tepede küçük bir gözetleme kulesi, eteğinde ise bir yerleşim vardı.' },
  { id: 'kup', name: 'Erzak küpü', at: [21, 62.6], mark: [21, 0.9, 64.4], kat: 'hoyuk', k: 0, soru: 'Surların metrelerce altından, açmanın dibinden çıkan iri erzak küpü', ipucu: 'En derindeki en eskidir.', source: SRC.hyp,
    text: 'Kale bir höyüğün üstünde durur. Güney köşedeki 2003–2005 açmaları 8,5 metreye indi; MÖ 3750\'lere uzanan buluntular, Geç Uruk dönemi (MÖ 3400–3200) malzemesi, erzak küpleri ve mezarlar çıktı.' },
  { id: 'kayitbay', name: 'Onarım yazıtı', at: [23.6, -35.6], mark: [22.6, 1.6, -38.6], kat: 'memluk', k: 0, soru: 'Burç onarımını anlatan yazıt: Sultan Kayıtbay, 1481', ipucu: 'Kayıtbay Mısır\'dan hüküm sürüyordu; şehir 1516\'da Osmanlı\'ya geçti.', source: SRC.tm,
    text: 'Memlûk sultanı Kayıtbay kaleyi 1481\'de onarttı. Kale o yıllarda Memlûk, Dulkadirli ve Osmanlı toprakları arasındaki sınır bölgesindeydi.' },
];
BUL_KAIDE.push([-8.4, 18.4], [22.4, -38.9]);
/** Yerleştirme: doğruysa true */
export const yerlestir = (b: Buluntu, katman: string) => b.kat === katman;

/* ===================== duraklar ===================== */
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: V3; k: number }
const mk = (id: string, name: string, kicker: string, at: V2, mark: V3, text: string, source: Source, reach = 2.6, k = 0): Spot => ({ id, name, kicker, at, reach, text, source, mark, k });
const D3 = (a: number, b: number, y: number): V3 => { const [x, z] = dunya(a, b); return [x, y, z]; };
export const SPOTS: Spot[] = [
  mk('kopru', 'Köprü ve hendek', 'Batı girişi', [-88, 34], [-88, KOPRU.y + 1.35, 32.5],
    'Kaleyi batıdan güneye saran hendek kuru kalmış geniş bir çukurdur; kaynaklar yaklaşık 30 metre genişlik, 10 metre derinlik ve 200 metre uzunluk verir. Eskiden iner kalkar bir köprüyle geçilirdi, bugün yerinde demir köprü var.', SRC.ans, 3),
  mk('kapi', 'Ana kapı', 'Dizdar Kapısı', dunya(-3.6, -2.6), D3(-1.1, -3, -5.3),
    'Kapının iki yanındaki nişlerde Antep savunmasının kahramanlarının heykelleri durur. Surlar iki sıra kesme taş arasına moloz doldurularak örülmüştür. Kapıdan sonra yol ikiye ayrılır: sola çıkan yol tepeye, düz giden galerilere varır.', SRC.ans),
  mk('panorama', 'Panorama Müzesi', 'Savunma ve Kahramanlık', dunya(28, 0), D3(28, 0, ALT + 2.3),
    'Eski galerilere kurulan müze, 1920–1921 Antep savunmasını anlatır. Kaynaktaki sayımda 62 heykel, 37 kabartma, 13 büst ve 18 pano var. (Buradaki heykel ve kabartmalar temsilîdir.)', SRC.ans, 3, 1),
  mk('hamam', 'Kale hamamı', 'Rampanın solu', dunya(12.2, 17.4), D3(9.2, 17.3, 1.9),
    'Kentteki Naip Hamamı\'nın küçük bir benzeri sayılan hamamın giriş, soğukluk, sıcaklık ve hela bölümleri kazıldı. Soğukluğun ortasında on iki dilimli bir havuz, zeminde siyah taş döşeme var.', SRC.ans, 3),
  mk('mescit', 'Mescit', '2000 kazısı', [9.4, 25.6], [9.4, 1.9, 28.4],
    'Dikdörtgen planlı mescidin mihrabı ve iki yanındaki ikişer niş bulundu. Duvarında, başka bir yapıdan alınmış çift başlı kartal kabartması yeniden kullanılmıştı. (Oyundaki yeri yaklaşıktır.)', SRC.ans),
  mk('kisla', 'Uzun yapı', 'Beş sütun kaidesi', [36.6, 11.6], [40, 1.5, 11.6],
    '2003\'te bulunan 17,5 × 6 metrelik yapının ortasında beş sütun kaidesi sıralanır; büyük olasılıkla kışlaydı. Çevresinden taş gülleler, su künkleri ve kandiller çıktı.', SRC.ans, 3),
  mk('burclar', 'Surlar ve burçlar', 'Kuzeydoğu', [40.6, -14.6], [43, 1.6, -18.2],
    'Bugün 12 burç ayakta; Evliya Çelebi 36 sayar. 6 Şubat 2023 depreminde surların bir bölümü yıkıldı. Onarımın bittiği Aralık 2025\'te duyuruldu. Kale 1950\'lerde ve 1970\'lerin başında da onarılmıştı.', SRC.cnn, 5),
  mk('sarnic', 'Sarnıç tüneli', 'Kuzeybatı', tunDunya(19.2, 0), [...tunDunya(21.6, 0.1), 0].map((v, i, L) => (i === 1 ? TUN.alt + 1.6 : i === 2 ? L[1] : v)) as V3,
    'Kayaya oyulmuş geniş basamaklar kaleden iki sarnıca iner. Kuşatmada su buradan sağlanırdı. Tünelin dışarı açılan kolu bugün kapalıdır; bir bölümünün tavanı çökmüştür. (Ölçüler basitleştirildi.)', SRC.hyp, 3, 2),
];
export const CARD_DONE = { id: 'usta', name: 'Beş katman, tek tepe', kicker: 'Gaziantep Kalesi',
  text: 'Höyük, Roma kulesi, Justinianus\'un surları, Memlûk onarımı ve Osmanlı kapısı üst üste duruyor. Alttaki her katman bir sonrakinin zemini oldu. (Buluntuların oyundaki yerleri temsilîdir.)', source: SRC.tm };
export const START: { at: V2; yaw: number } = { at: [-103, 33], yaw: -Math.PI / 2 + 0.15 };
const yakin = <T extends { at: V2; k: number }>(L: T[], x: number, z: number, r: (t: T) => number): T | null => { let best: T | null = null, bd = Infinity; for (const s of L) { if (s.k !== kat.k) continue; const d = hypot(s.at[0] - x, s.at[1] - z); if (d < r(s) && d < bd) { bd = d; best = s; } } return best; };
export const nearestSpot = (x: number, z: number) => yakin(SPOTS, x, z, (s) => s.reach);
export const nearestBuluntu = (x: number, z: number) => yakin(BULUNTULAR, x, z, () => 2);
