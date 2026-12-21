/**
 * Galata Kulesi — 0. bölüm "Meydan": kulenin dibindeki kalabalık sokaklar (saf; React ve three.js'e bağımlı değildir, test edilir).
 *
 * Koordinat: kule (0, 0), x doğu, z güney (three.js'te -z kuzeydir). Yön (bearing): kuzey 0°, saat yönünde.
 * Yürünebilir alan = kulenin çevresindeki meydan dairesi + ondan çıkan sokak dikdörtgenleri; kule gövdesi engeldir.
 *
 * DOĞRULANMADI: sokak adları gerçektir ama yönleri, genişlikleri ve uzunlukları fotoğraflardan ve genel bilgiden
 * tahmindir (ölçülmedi). Dükkânlar temsilîdir: gerçek bir işletmeyi göstermez, adları türdür (müzik aletçisi, simitçi…).
 * Galata Mevlevihanesi gerçekte kuleden ~400 m uzaktadır; burada Galip Dede Caddesi'nin ucuna yakın, temsilî konur.
 */
import type { XZ } from './firstPerson';

export const TOWER_BASE_R = 8.3;        // TowerExterior R.base ile aynı
export const PLAZA_R = 24;              // meydan dairesi yarıçapı (m)
export const BUILDING_DEPTH = 12;       // sokak kenarındaki binaların derinliği (görsel)

/** Yön (derece) → yatay birim vektör [x, z] */
export const dirOf = (bearingDeg: number): XZ => { const b = (bearingDeg * Math.PI) / 180; return [Math.sin(b), -Math.cos(b)]; };

export interface Street { id: string; name: string; bearing: number; width: number; length: number; note: string }
/** Meydandan çıkan sokaklar: eksen meydan merkezinden başlar, `length` merkezden ölçülür */
export const STREETS: Street[] = [
  { id: 'galip-dede', name: 'Galip Dede Caddesi', bearing: 350, width: 7, length: 95, note: 'Tünel’e çıkan, müzik aleti dükkânlarıyla bilinen yokuş' },
  { id: 'serdar', name: 'Serdar-ı Ekrem Sokağı', bearing: 300, width: 6, length: 85, note: 'Renkli cumbalı binaların arasından kuleye bakan dar sokak' },
  { id: 'hendek', name: 'Büyük Hendek Caddesi', bearing: 252, width: 8, length: 85, note: 'Şişhane yönüne inen cadde' },
  { id: 'kule-sokak', name: 'Galata Kulesi Sokağı', bearing: 165, width: 7, length: 75, note: 'Karaköy’e inen sokak' },
];
export const streetById = (id: string) => STREETS.find((s) => s.id === id)!;

/** Sokak eksenine göre yerel koordinat: s = eksen boyunca (merkezden), t = sağa (+) / sola (-) */
export function toStreet(st: Street, [x, z]: XZ): { s: number; t: number } {
  const [dx, dz] = dirOf(st.bearing);
  return { s: x * dx + z * dz, t: x * -dz + z * dx };
}
export function fromStreet(st: Street, s: number, t: number): XZ {
  const [dx, dz] = dirOf(st.bearing);
  return [dx * s - dz * t, dz * s + dx * t];
}

/** Konumu meydan + sokaklar birleşimine sıkıştırır (en yakın izinli nokta), sonra kule gövdesinden dışarı iter */
export function clampMeydan(p: XZ, margin = 0.35): XZ {
  const cands: XZ[] = [];
  const r = Math.hypot(p[0], p[1]), R = PLAZA_R - margin;
  cands.push(r <= R ? p : [(p[0] / r) * R, (p[1] / r) * R]);
  for (const st of STREETS) {
    const { s, t } = toStreet(st, p), hw = st.width / 2 - margin;
    cands.push(fromStreet(st, Math.max(0, Math.min(st.length - margin, s)), Math.max(-hw, Math.min(hw, t))));
  }
  let best = cands[0], bd = Infinity;
  for (const c of cands) { const d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < bd) { bd = d; best = c; } }
  const rr = Math.hypot(best[0], best[1]), minR = TOWER_BASE_R + 0.6;
  if (rr < minR) best = rr < 1e-6 ? [0, minR] : [(best[0] / rr) * minR, (best[1] / rr) * minR];
  return best;
}

/** Kule kapısı: güney yüzü (TowerExterior'da kapı açısı π/2 → +z). Buraya yürüyünce zindana girilir. */
export const TOWER_DOOR: XZ = [0, TOWER_BASE_R + 0.7];
export const TOWER_DOOR_REACH = 1.6;
/** Oyuncu meydana güneyden, Galata Kulesi Sokağı'nın içinden kuleye bakarak başlar */
export const MEYDAN_SPAWN = (() => { const st = streetById('kule-sokak'); const [x, z] = fromStreet(st, 40, 0); return { x, z, yaw: Math.atan2(x, z) }; })();

export type ShopKind = 'muzik' | 'ney' | 'mevlevihane' | 'simit' | 'kahve' | 'lokum' | 'cini' | 'antika' | 'sahaf' | 'firin' | 'dondurma' | 'kartpostal';
export interface Shop {
  id: string; kind: ShopKind; name: string; sign: string;
  /** Sokakta: sokak id, eksen boyunca s, taraf (+1 sağ, -1 sol). Meydanda: street = 'meydan', s = yön (derece). */
  street: string; s: number; side: 1 | -1;
  text: string; source: { title: string; url: string };
}
const W_GALATA = { title: 'Wikipedia — Galata', url: 'https://en.wikipedia.org/wiki/Galata' };
export const SHOPS: Shop[] = [
  { id: 'muzik', kind: 'muzik', name: 'Müzik aletleri dükkânı', sign: 'MÜZİK ALETLERİ', street: 'galip-dede', s: 36, side: 1,
    text: 'Galip Dede Caddesi, vitrinleri ud, bağlama, darbuka ve gitarla dolu dükkânlarıyla bilinir. Kulenin dibinden Tünel’e kadar yokuş boyunca sıralanırlar.', source: W_GALATA },
  { id: 'ney', kind: 'ney', name: 'Ney ve ud atölyesi', sign: 'NEY · UD ATÖLYESİ', street: 'galip-dede', s: 58, side: -1,
    text: 'Ney, kamıştan yapılan üflemeli bir sazdır ve Mevlevî musikisinin baş sazıdır. Caddenin yukarısındaki Mevlevîhane yüzünden bu sokakta ney ustalarına rastlamak şaşırtıcı değildir.', source: { title: 'Wikipedia — Ney', url: 'https://en.wikipedia.org/wiki/Ney' } },
  { id: 'mevlevihane', kind: 'mevlevihane', name: 'Galata Mevlevîhanesi kapısı', sign: 'GALATA MEVLEVÎHANESİ', street: 'galip-dede', s: 86, side: 1,
    text: 'İstanbul’un ilk Mevlevîhanesi 1491’de kuruldu; bugün müzedir ve semâ törenleriyle bilinir. Gerçekte kuleden yaklaşık 400 m uzaktadır; oyunda caddenin ucuna temsilî olarak kondu.', source: { title: 'Wikipedia — Galata Mevlevi House', url: 'https://en.wikipedia.org/wiki/Galata_Mevlevi_House' } },
  { id: 'kahve', kind: 'kahve', name: 'Kahvehane', sign: 'TÜRK KAHVESİ', street: 'meydan', s: 70, side: 1,
    text: 'Kulenin dibindeki kahvehanelerde Türk kahvesi cezvede pişirilir, köpüğüyle ve bir bardak suyla gelir. Türk kahvesi kültürü 2013’te UNESCO Somut Olmayan Kültürel Miras listesine girdi.', source: { title: 'UNESCO — Turkish coffee culture and tradition', url: 'https://ich.unesco.org/en/RL/turkish-coffee-culture-and-tradition-00645' } },
  { id: 'simit', kind: 'simit', name: 'Simit arabası', sign: 'SİMİT', street: 'meydan', s: 205, side: 1,
    text: 'Susamlı simit İstanbul sokaklarının en tanıdık yiyeceğidir; seyyar camlı arabalarda satılır. Kule meydanında da sabahtan akşama simitçi bulunur.', source: { title: 'Wikipedia — Simit', url: 'https://en.wikipedia.org/wiki/Simit' } },
  { id: 'lokum', kind: 'lokum', name: 'Lokum ve akide şekercisi', sign: 'LOKUM · AKİDE', street: 'serdar', s: 32, side: -1,
    text: 'Lokum nişasta ve şekerle yapılır; gül, fıstık ve fındıklı çeşitleri vardır. Akide şekeri Osmanlı’da yeniçerilere ulufe günü dağıtılan sert şekerdi.', source: { title: 'Wikipedia — Turkish delight', url: 'https://en.wikipedia.org/wiki/Turkish_delight' } },
  { id: 'cini', kind: 'cini', name: 'Çini ve seramik dükkânı', sign: 'ÇİNİ · SERAMİK', street: 'serdar', s: 52, side: 1,
    text: 'Vitrindeki mavi-beyaz tabaklar İznik çinisinin desenlerini taklit eder. İznik çinisi 16. yüzyılda Osmanlı camilerinin duvarlarını süsledi.', source: { title: 'Wikipedia — İznik pottery', url: 'https://en.wikipedia.org/wiki/%C4%B0znik_pottery' } },
  { id: 'antika', kind: 'antika', name: 'Antikacı', sign: 'ANTİKA', street: 'hendek', s: 34, side: 1,
    text: 'Beyoğlu’nun eski sokaklarında antikacılar, gramofonlardan bakır cezvelere kadar şehrin eski eşyalarını satar.', source: W_GALATA },
  { id: 'sahaf', kind: 'sahaf', name: 'Sahaf', sign: 'SAHAF', street: 'hendek', s: 56, side: -1,
    text: 'Sahaf, eski ve ikinci el kitap satan dükkândır. Rafların arasında eski İstanbul kartpostalları ve haritalar da bulunur.', source: W_GALATA },
  { id: 'firin', kind: 'firin', name: 'Fırın', sign: 'FIRIN', street: 'hendek', s: 72, side: 1,
    text: 'Mahalle fırınları sabahın erken saatinde ekmek, poğaça ve açma çıkarır; sokak sabah bu kokuyla uyanır.', source: W_GALATA },
  { id: 'dondurma', kind: 'dondurma', name: 'Dondurmacı', sign: 'DONDURMA', street: 'kule-sokak', s: 30, side: -1,
    text: 'Salep ve sakızla yapılan dövme dondurma uzayan, sakızlı bir dokudadır; satıcısı külahı müşteriye uzatıp geri çekerek şov yapar.', source: { title: 'Wikipedia — Dondurma', url: 'https://en.wikipedia.org/wiki/Dondurma' } },
  { id: 'kartpostal', kind: 'kartpostal', name: 'Kartpostal ve fotoğrafçı', sign: 'KARTPOSTAL', street: 'kule-sokak', s: 50, side: 1,
    text: 'Galata Kulesi 19. yüzyıldan beri İstanbul kartpostallarının en sık görülen yapılarından biridir. Külahı 1965–67 onarımında bugünkü konik biçimine kavuştu.', source: { title: 'Wikipedia — Galata Tower', url: 'https://en.wikipedia.org/wiki/Galata_Tower' } },
];
export const SHOPS_TO_SEE = 4;

/**
 * Dükkânın cephe konumu: vitrin ortası (x, z), cepheye dik dışa bakan yön (normal, sokağa/meydana doğru) ve
 * oyuncunun duracağı nokta. Sokakta cephe sokak kenarındadır; meydanda daire kenarındadır.
 */
export function shopPose(sh: Shop): { pos: XZ; normal: XZ; stand: XZ } {
  if (sh.street === 'meydan') {
    const d = dirOf(sh.s), pos: XZ = [d[0] * PLAZA_R, d[1] * PLAZA_R];
    return { pos, normal: [-d[0], -d[1]], stand: [d[0] * (PLAZA_R - 3), d[1] * (PLAZA_R - 3)] };
  }
  const st = streetById(sh.street), hw = st.width / 2;
  const pos = fromStreet(st, sh.s, sh.side * hw), a = fromStreet(st, 0, -sh.side), o = fromStreet(st, 0, 0);
  const normal: XZ = [a[0] - o[0], a[1] - o[1]];
  return { pos, normal, stand: fromStreet(st, sh.s, sh.side * (hw - 2)) };
}
export const SHOP_REACH = 5.5;          // vitrine bu kadar yakınken bakınca "Dükkâna bak"
export const SHOP_LOOK = 0.6;           // bakış açısı toleransı (rad)

/** Kahvehane önünde oyuncunun oturabileceği boş masalar (masa ortası; kalabalık bunlara oturmaz). SquareScene masaları buradan da çizer. */
export const CAFE_TABLES: { db: number; r: number; umbrella: boolean; free: boolean }[] = [
  { db: -7, r: 20.6, umbrella: true, free: false }, { db: -2.5, r: 19.6, umbrella: false, free: true }, { db: 2.5, r: 19.6, umbrella: false, free: false },
  { db: 7, r: 20.6, umbrella: true, free: false }, { db: -4.8, r: 16.9, umbrella: false, free: false }, { db: 4.8, r: 16.9, umbrella: true, free: true },
];
export const cafeTablePos = (t: { db: number; r: number }): XZ => { const kahve = SHOPS.find((s) => s.id === 'kahve')!, d = dirOf(kahve.s + t.db); return [d[0] * t.r, d[1] * t.r]; };
export const CAFE_SEATS = CAFE_TABLES.filter((t) => t.free).map(cafeTablePos);
/** Oturma yeri: masanın kuleden uzak yanı; yüz masaya ve kuleye döner (yaw: ileri = (-sin, -cos)) */
export function seatPose(i: number) { const [x, z] = CAFE_SEATS[i], l = Math.hypot(x, z), ux = x / l, uz = z / l; return { x: x + ux * 0.8, z: z + uz * 0.8, yaw: Math.atan2(ux, uz) }; }
export const SEAT_REACH = 2.4;
