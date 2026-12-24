/**
 * Hasankeyf — "Türbeyi Taşı". Saf veri (three.js'siz, test edilir).
 *
 * Eksenler: +x doğu, +z güney; (0,0) = 37.7135 K, 41.4095 D. y = 0 Dicle'nin baraj öncesi yüzeyi (yaklaşık 465 m). Yükseklikler gerçek arazi
 * verisinden, yapıların yerleri OpenStreetMap'ten gelir; uzaklıklar kısaltılmamıştır. İki yürünebilir alan vardır: Dicle'nin kuzey kıyısı
 * ("kiyi") ve türbenin bugünkü yeri ("park"). Kaya, aşağı kent ve Kültür Park uzaktan görünür. Belirsizlikler: docs/HASANKEYF.md.
 *
 * Mekanik: türbe tekerlekli taşıyıcının (SPMT) üstündedir; oyuncu gerçek güzergâhın ilk ve son bölümünü sürer, arası atlanır. Yokuşta hızlı
 * gidilirse sarsıntı artar. Türbe yerine konunca göl 525 m kotuna yükselir.
 */
import { boy } from '../shared/boy';
import veri from './arazi.json';
import { dec, n2, sample, sm } from '../shared/grid';
export type V2 = [number, number];
const { abs, hypot, max, min } = Math;
export const UZAK = dec(veri.uzak, 10), ORTA = dec(veri.orta, 10);

/* ===================== Dicle ===================== */
/** Akarsuyun orta çizgisi (2016 uydu görüntüsünden) ve yarı genişliği */
export const NEHIR: V2[] = [[-20000, 1400], [-6000, 500], [-1800, 0], [-1656, 0], [-1512, -72], [-1404, -216], [-1260, -342], [-1116, -371], [-972, -288], [-828, -144], [-684, -54], [-540, 0], [-360, 58], [-180, 60], [-40, 24], [95, -85], [216, -205], [360, -300], [540, -331], [720, -288], [900, -234], [1152, -216], [1440, -234], [1620, -306], [1800, -432]];
export const RIVER = { y: 0, half: 48 };
/** Baraj gölünün normal işletme kotu 525 m */
export const LAKE_Y = 60;
/** Kırık çizgiye uzaklık; yan > 0: akış yönünün solu (kuzey yaka) */
export function nearestOn(L: V2[], x: number, z: number): { d: number; s: number; dir: V2; yan: number } {
  let best = { d: Infinity, s: 0, dir: [0, -1] as V2, yan: 0 }, acc = 0;
  for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], vx = bx - ax, vz = bz - az, l = boy(vx, vz), t = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / (l * l))), d = boy(x - ax - vx * t, z - az - vz * t);
    if (d < best.d) best = { d, s: acc + t * l, dir: [vx / l, vz / l], yan: vz * (x - ax) - vx * (z - az) }; acc += l; }
  return best;
}
export const nehir = (x: number, z: number) => nearestOn(NEHIR, x, z);

/* ===================== kale kayalığı ===================== */
/** Kayalığın kenarı (gerçek yükseklik verisi ve uydu görüntüsüne bakılarak çizildi) */
export const KAYA: V2[] = [[-250, 222], [-215, 172], [-170, 142], [-120, 124], [-70, 108], [-20, 88], [30, 68], [72, 62], [100, 84], [108, 125], [95, 165], [72, 205], [58, 245], [50, 300], [38, 360], [20, 420], [-30, 470], [-110, 480], [-180, 450], [-225, 380], [-262, 300]];
const HALKA: V2[] = [...KAYA, KAYA[0]];
export function icinde(P: V2[], x: number, z: number) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
/** Kayalığın üstü */
export const kayaUst = (x: number, z: number) => max(74 + 20 * sm(95, -90, x) + n2(x / 26, z / 26) * 2.2, sample(ORTA, x, z));
/** Kayalığın eteği: ırmak yanında kıyı, kent yanında yamaç */
export const kayaDip = (x: number, z: number) => 2 + 24 * sm(58, 125, x) * sm(50, 110, z) + 14 * sm(300, 440, z);

/* ===================== türbe ve park ===================== */
export const TOMB0: V2 = [-352, -240], PAD: V2 = [1160, -1275];
export const TOMB_R = 6.2;
/** Yeni yerdeki dairesel taş meydan: yarıçap ve yükseklik */
export const MEYDAN = { r: 38, y: 77 };
/** Taşıma güzergâhının sürülen iki bölümü (ilki eski yerinden, ikincisi yeni yerine) */
export const ROADS: V2[][] = [[TOMB0, [-318, -292], [-262, -336], [-196, -362], [-138, -396]], [[1040, -1070], [1072, -1122], [1096, -1176], [1126, -1226], PAD]];
export const ROAD_W = 14;
const uzun = (L: V2[]) => L.slice(1).reduce((a, p, i) => a + hypot(p[0] - L[i][0], p[1] - L[i][1]), 0);
export const ROAD_LEN = ROADS.map(uzun);
export const nearestOnRoad = (leg: number, x: number, z: number) => nearestOn(ROADS[leg], x, z);
/** Taşıyıcı yolda kalmalı (kenarlarda 1,5 m pay) */
export const onRoad = (leg: number, x: number, z: number) => nearestOnRoad(leg, x, z).d < ROAD_W / 2 - 1.5;
export const MAX_SPEED = 6.2;
/** Yokuş arttıkça güvenli hız düşer (m/s) */
export const safeSpeed = (slope: number) => max(1.6, MAX_SPEED + 0.1 - abs(slope) * 42);

/* ===================== arazi ===================== */
export function terrainY(x: number, z: number): number {
  let h = sample(ORTA, x, z); if (abs(x) > 1780 || abs(z) > 1780) h = sample(UZAK, x, z);
  const q = nehir(x, z), guney = q.yan < 0 && x > -900 && x < 700;
  if (x > -330 && x < 190 && z > 0 && z < 560) { const d = nearestOn(HALKA, x, z).d; if (icinde(KAYA, x, z)) h = d < 17 ? kayaDip(x, z) : kayaUst(x, z); else h = min(h, kayaDip(x, z) + d * 0.55); }
  else if (guney && z > 60) { const t = (h - 10) / 60; if (t > 0 && t < 1 && x < 0) h += (10 + 60 * (0.3 * t + 0.7 * sm(0.3, 0.62, t)) - h) * sm(-460, -380, x); }
  if (z > 60 && x < 700) h += sm(8, 40, h) * n2(x / 17, z / 17) * 1.6;
  h = max(h, 1.6 + min(3, (q.d - RIVER.half) * 0.03));
  const kenar = guney ? 7 : 20; h = -2.6 + (h + 2.6) * sm(RIVER.half - 6, RIVER.half + kenar, q.d);
  if (x > 900 && z < -900) { const d = hypot(x - PAD[0], z - PAD[1]); h = MEYDAN.y + (h - MEYDAN.y) * sm(MEYDAN.r + 2, MEYDAN.r + 45, d); }
  return h;
}
export const groundY = terrainY;

/* ===================== yapıların yerleri (OpenStreetMap) ===================== */
export const AYAKLAR: V2[] = [[132, -100], [79, -119], [31, -135]];
/** Ayakta kalan kemerin kıyıdaki ucu */
export const KEMER_UCU: V2 = [8, -143];
export const MINARE: V2 = [170, -40];
export const HAMAM0: V2 = [-111, -105], ZAVIYE0: V2 = [165, -424];
export const YENI = { rizk: [1501, -1438] as V2, hamam: [1333, -1587] as V2, zaviye: [1469, -1761] as V2, suleyman: [1618, -1514] as V2, koc: [1655, -1577] as V2, muze: [1715, -1491] as V2 };

/** Bekleyen taşıyıcının yeri: taşımadan önce ve sonra */
export const BEKLE: V2[] = [[-322, -268], [1134, -1252]];
/** Meydanın yanındaki kazı kalıntıları (merkez, yarı boyutlar) */
export const KALINTI = { x: 1192, z: -1288, a: 9, b: 6 };

/* ===================== yürüyüş ===================== */
export type Bolge = 'kiyi' | 'park';
export const bolge = (x: number): Bolge => (x > 700 ? 'park' : 'kiyi');
export const BOUNDS = { kiyi: { x0: -470, x1: 330, z0: -450, z1: 420 }, park: { x0: 960, x1: 1760, z0: -1800, z1: -1010 } };
/** Kıyı gezisi: türbeden hamama ve köprüye uzanan bant */
export const GEZI: V2[] = [TOMB0, [-230, -168], [-112, -122], [-52, -118], [38, -170]];
const ENGEL: [number, number, number][] = [[HAMAM0[0], HAMAM0[1], 10], [AYAKLAR[2][0], AYAKLAR[2][1], 11], [KEMER_UCU[0], KEMER_UCU[1], 6], [-7, -148, 8], [BEKLE[0][0], BEKLE[0][1], 9], [BEKLE[1][0], BEKLE[1][1], 9]];
export function walkable(x: number, z: number, water = RIVER.y, tomb: V2 = TOMB0): boolean {
  if (hypot(x - tomb[0], z - tomb[1]) < TOMB_R + 0.5 || terrainY(x, z) < water + 0.5 || ENGEL.some(([a, b, r]) => hypot(x - a, z - b) < r)) return false;
  if (abs(x - KALINTI.x) < KALINTI.a + 0.6 && abs(z - KALINTI.z) < KALINTI.b + 0.6) return false;
  if (bolge(x) === 'park') return hypot((x - PAD[0]) / 95, (z - PAD[1] - 20) / 85) < 1;
  const q = nehir(x, z); if (q.yan < 0 || q.d < RIVER.half + 6) return false;
  return nearestOn(GEZI, x, z).d < 72;
}
export function slide(p: V2, dx: number, dz: number, water = RIVER.y, tomb: V2 = TOMB0): V2 {
  let [x, z] = p;
  if (walkable(x + dx, z, water, tomb)) x += dx;
  if (walkable(x, z + dz, water, tomb)) z += dz;
  return [x, z];
}

/* ===================== duraklar ===================== */
export interface Source { title: string; url: string }
export interface Spot { id: string; name: string; kicker: string; at: V2; reach: number; text: string; source: Source; mark: [number, number, number] }
const SRC = {
  gov: { title: 'Hasankeyf Kaymakamlığı — Tarihî eserler', url: 'https://www.hasankeyf.gov.tr/tarihi-eserler' },
  tdv: { title: 'TDV İslâm Ansiklopedisi — Dicle Köprüsü', url: 'https://islamansiklopedisi.org.tr/dicle-koprusu--hasankeyf' },
  natgeo: { title: 'National Geographic — Turkey flooding, dams, displaced antiquities', url: 'https://www.nationalgeographic.com/magazine/article/turkey-flooding-dams-displaced-antiquities-mesopotamia' },
  rizk: { title: 'CNN Türk — Hasankeyf\'teki son eser Er-Rızk Camisi taşınıyor', url: 'https://cnnturk.com/turkiye/hasankeyfteki-son-eser-er-rizk-camisi-tasiniyor-1462068' },
  turbe: { title: 'Habertürk — Hasankeyf\'te 552 yıllık Zeynel Bey Türbesi', url: 'https://www.haberturk.com/hasankeyf-te-552-yillik-zeynel-bey-turbesi-turistlerin-ugrak-noktalarindan-3837248' },
  tasima: { title: 'CNN Türk — Tarihi türbe 2 kilometre taşınacak (SPMT)', url: 'https://cnnturk.com/turkiye/tarihi-turbe-2-kilometre-tasinacak-595781' },
  bakan: { title: 'CNN Türk — Bakandan Hasankeyf tarihi eserleri hakkında açıklama', url: 'https://cnnturk.com/turkiye/bakandan-hasankeyf-tarihi-eserleri-hakkinda-onemli-aciklama-651734' },
  npr: { title: 'NPR — Turkish valley home to human settlements for millennia soon will be a lake', url: 'https://www.npr.org/2019/12/01/783932621/turkish-valley-home-to-human-settlements-for-millenia-soon-will-be-a-lake' },
};
const mk = (id: string, name: string, kicker: string, at: V2, mark: [number, number, number], text: string, source: Source, reach = 9): Spot => ({ id, name, kicker, at, reach, text, source, mark });
export const SPOTS: Spot[] = [
  mk('turbe', 'Zeynel Bey Türbesi', 'Türbe', [-352, -227], [-352, 19.5, -232],
    'Akkoyunlu hükümdarı Uzun Hasan, 1473\'teki Otlukbeli Savaşı\'nda ölen oğlu Zeynel Bey için bu türbeyi yaptırdı. Dıştan silindirik görünen yapı içten sekizgendir; gövdesi sırlı tuğlalarla örülmüş baklava desenleriyle kaplıdır. Orta Asya geleneğini taşıyan bu biçimiyle Anadolu\'da tek örnek sayılır.', SRC.turbe),
  mk('kale', 'Kale ve mağaralar', 'Kayalık', [-52, -104], [-52, 9, -84],
    'Dicle\'nin güneyindeki kalker kayalığın tepesinde kale ve saraylar, yamaçlarında ise kayaya oyulmuş mağara konutlar vardır. Kaynaklar bu oyma mekânların sayısını 5.000 ile 7.000 arasında verir; bir kısmı yakın zamana kadar depo ya da konut olarak kullanıldı.', SRC.natgeo),
  mk('kopru', 'Eski Köprü', 'Köprü', [14, -160], [24, 11, -152],
    'Dicle\'nin üstündeki köprü Artuklu hükümdarı Fahreddin Kara Arslan dönemine tarihlenir. Ortadaki büyük kemerin açıklığı yaklaşık 40 metreydi; ortasında, düşman gelince kaldırılabilen ahşap bir bölüm olduğu anlatılır. Geriye üç büyük ayak ve kıyıdaki kemer kaldı.', SRC.tdv),
  mk('minare', 'El Rızk Camii minaresi', 'Minare', [58, -180], [70, 12, -168],
    'Karşı kıyıdaki El Rızk Camii\'ni 1409\'da Eyyubi Sultanı Süleyman yaptırdı; minaresi, birbirini görmeden çıkan iki merdiveniyle tanınır ve Hasankeyf\'in simgesidir. Göl altında kalmasın diye önce minare, sonra caminin kalan bölümleri yeni Kültür Park\'a taşındı.', SRC.gov),
  mk('park', 'Kültür Park', 'Yeni yer', [1196, -1258], [1201, 80.5, -1258],
    'Baraj suları yükselmeden önce Hasankeyf\'in yapılarından bir bölümü, kentin kuzeyinde yüksekte kurulan yeni alana taşındı: Zeynel Bey Türbesi, Artuklu Hamamı, İmam Abdullah Zaviyesi, kalenin Orta Kapısı, Sultan Süleyman ve El Rızk camilerinin bölümleri bunlar arasındadır. Karşıdaki minareler ve müze bu alandadır.', SRC.bakan, 10),
];
export const CARD_TASIMA = { id: 'tasima', name: 'Türbe yerine kondu', kicker: 'Taşıma · 2017',
  text: 'Zeynel Bey Türbesi 2017\'de, tekerlekli modüler bir taşıyıcı platformun (SPMT) üstüne konarak yaklaşık 2 km uzaklıktaki Kültür Park\'a taşındı. Taşınan yükün yaklaşık 1.100–1.150 ton olduğu bildirildi; bu yöntem Türkiye\'de bir yapıda ilk kez uygulandı. (Oyunda yolun ilk ve son bölümünü sürersin; arası atlanır.)', source: SRC.tasima };
export const CARD_BARAJ = { id: 'baraj', name: 'Su altındaki kent', kicker: 'Ilısu Barajı · 2019–2020',
  text: 'Ilısu Barajı\'nın göl alanı 2019–2020\'de dolunca Hasankeyf\'in aşağı kenti, Eski Köprü\'nün ayakları ve kıyıdaki yapıların çoğu su altında kaldı. Yeni Hasankeyf yukarıda kuruldu; kayalığın üst kısmı ve kale suyun üstünde kaldı. (Oyunda göl, barajın normal işletme kotu olan 525 m\'ye yükselir; kaynaklar dolma tarihini 2019 ya da 2020 olarak verir.)', source: SRC.npr };
export const START: { at: V2; yaw: number } = { at: [-365, -266], yaw: -2.68 };
export function nearestSpot(x: number, z: number): Spot | null {
  let best: Spot | null = null, bd = Infinity;
  for (const s of SPOTS) { const d = hypot(s.at[0] - x, s.at[1] - z); if (d < s.reach && d < bd) { bd = d; best = s; } }
  return best;
}
/** Taşımayı başlatma noktası (türbenin kuzeyinde, taşıyıcının yanında) */
export const DRIVE_AT: V2 = [-338, -253];
