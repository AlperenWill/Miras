/**
 * Galata Kulesi — 0. bölüm "Meydan": kulenin dibindeki kalabalık sokaklar (saf; React ve three.js'e bağımlı değildir, test edilir).
 *
 * Koordinat: kule (0, 0), x doğu, z güney (three.js'te -z kuzeydir). Yön (bearing): kuzey 0°, saat yönünde.
 * Yürünebilir alan = kulenin çevresindeki meydan dairesi + ondan çıkan sokak dikdörtgenleri; kule gövdesi engeldir.
 *
 * Sokakların kuleden çıkış yönü gerçektir (Overture/OSM yol çizgilerinden); oyunda hepsi düz birer çizgidir, genişlik ve uzunluk
 * tahmindir. Dükkânların türü ve sırası gerçek sokaklara benzer (dukkanlar.ts); adları geneldir ("Kafe", "Büfe"), cepheleri temsilîdir.
 * Gerçek işletme adı ve logo kullanılmaz: proje kimsenin reklamını yapmasın.
 * Galata Mevlevihanesi gerçekte kuleden ~400 m uzaktadır; burada Galip Dede Caddesi'nin ucuna konur.
 */
import type { XZ } from './firstPerson';
import { DUKKANLAR } from './dukkanlar';

export const TOWER_BASE_R = 8.3;        // TowerExterior R.base ile aynı
export const PLAZA_R = 24;              // meydan dairesi yarıçapı (m)
export const BUILDING_DEPTH = 12;       // sokak kenarındaki binaların derinliği (görsel)

/** Yön (derece) → yatay birim vektör [x, z] */
export const dirOf = (bearingDeg: number): XZ => { const b = (bearingDeg * Math.PI) / 180; return [Math.sin(b), -Math.cos(b)]; };

export interface Street { id: string; name: string; bearing: number; width: number; length: number; note: string }
/** Meydandan çıkan sokaklar: eksen meydan merkezinden başlar, `length` merkezden ölçülür */
export const STREETS: Street[] = [
  { id: 'galip-dede', name: 'Galip Dede Caddesi', bearing: 45, width: 7, length: 105, note: 'Şahkapısı Sokağı’ndan geçilen, Tünel’e çıkan, müzik aleti dükkânlarıyla bilinen yokuş' },
  { id: 'yuksek-kaldirim', name: 'Yüksek Kaldırım Caddesi', bearing: 100, width: 7, length: 95, note: 'Karaköy’e inen dik yokuş ve Lüleci Hendek yönü' },
  { id: 'camekan', name: 'Camekan Sokağı', bearing: 158, width: 6, length: 90, note: 'Kuleden güneye inen, kafe ve atölyelerle dolu dar sokak' },
  { id: 'kule-sokak', name: 'Galata Kulesi Sokağı', bearing: 215, width: 7, length: 90, note: 'Bankalar Caddesi’ne inen sokak' },
  { id: 'hendek', name: 'Büyük Hendek Caddesi', bearing: 321, width: 8, length: 105, note: 'Şişhane yönüne giden cadde' },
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
  // kapı önündeki taş basamaklar: önden çıkılır, yanları korkuluk; koridor kapıdan içeri uzanır
  const [bx, bz] = best, B = KAPI_BASAMAK, ax = Math.abs(bx), on = B.z0 + PAY - bz, yan = B.hw + PAY - ax;
  if (bz > 6 && on > 0 && yan > 0) {
    const yol = KAPI_YARI + 0.23 * Math.max(0, Math.min(1, (bz - 9) / 0.6)), ice = ax - yol;
    if (ice <= 0) return best;
    if (ice <= yan && ice <= on) return [Math.sign(bx) * yol, bz];
    best = yan < on ? [Math.sign(bx) * (B.hw + PAY), bz] : [bx, B.z0 + PAY];
  }
  const rr = Math.hypot(best[0], best[1]), minR = TOWER_BASE_R + 0.6;
  if (rr < minR) best = rr < 1e-6 ? [0, minR] : [(best[0] / rr) * minR, (best[1] / rr) * minR];
  return best;
}

/** Kule kapısı: güney yüzü (+z). Eşiği meydandan 1 m yüksektedir (kule modelinden); önündeki taş basamaklardan kesintisiz girilir. */
export const TOWER_DOOR: XZ = [0, TOWER_BASE_R];
/** Kapıda yürünen yarı genişlik (floors.ts kapı nişiyle aynı) */
export const KAPI_YARI = 0.72;
const PAY = 0.32;
/** Basamaklar: z1'e kadar sahanlık (y 1,0), z0'da yere iner; hw: korkuluklarla yarı genişlik */
export const KAPI_BASAMAK = { z1: 9.3, z0: 10.8, n: 5, hw: 1.3, y: 1.0 };
/** Meydan zemininin yüksekliği */
export function meydanY(x: number, z: number): number {
  const B = KAPI_BASAMAK; if (z <= 0 || Math.abs(x) > B.hw) return 0;
  return B.y * Math.max(0, Math.min(1, (B.z0 + 0.15 - z) / (B.z0 - B.z1)));
}
/** Oyuncu meydana güneyden, Galata Kulesi Sokağı'nın içinden kuleye bakarak başlar */
export const MEYDAN_SPAWN = (() => { const st = streetById('kule-sokak'); const [x, z] = fromStreet(st, 40, 0); return { x, z, yaw: Math.atan2(x, z) }; })();

export type ShopKind = 'simit' | 'kahve' | 'mevlevihane' | keyof typeof TURLER;
/** Dükkân türlerinin Türkçe adı */
export const TURLER = {
  kafe: 'Kafe', restoran: 'Restoran', bar: 'Bar', bufe: 'Büfe', firin: 'Fırın ve pastane', tatli: 'Tatlıcı', sarap: 'Şarap evi', market: 'Market', kozmetik: 'Kozmetik ve bakım', otel: 'Otel', butik: 'Butik', dokuma: 'Dokuma ve tekstil', deri: 'Deri mağazası',
  taki: 'Takı ve aksesuar', hediyelik: 'Hediyelik eşya', galeri: 'Sanat galerisi', cam: 'Cam sanatı atölyesi', lamba: 'Lamba ve aydınlatma', muzik: 'Müzik aletleri', plak: 'Plakçı', kitap: 'Kitabevi', antika: 'Vintage ve ikinci el',
  optik: 'Optik', kuafor: 'Güzellik ve bakım', iletisim: 'İletişim', elektrik: 'Elektrik malzemesi', atolye: 'Atölye',
} as const;
export interface Shop {
  id: string; kind: ShopKind; name: string; sign: string;
  /** Sokakta: sokak id, eksen boyunca s, taraf (+1 sağ, -1 sol). Meydanda: street = 'meydan', s = yön (derece). */
  street: string; s: number; side: 1 | -1;
  text: string; source: { title: string; url: string };
}
const HARITA = { title: 'Overture Maps — Places', url: 'https://docs.overturemaps.org/guides/places/' };
/** Türe özgü kısa bilgi (varsa kartta eklenir) */
const BILGI: Partial<Record<ShopKind, string>> = {
  muzik: 'Galip Dede Caddesi ve çevresi, vitrinleri ud, bağlama ve gitarla dolu dükkânlarıyla bilinir.',
  tatli: 'Baklava, ince yufkaların arasına fıstık ya da ceviz konup şerbetlenerek yapılır.',
};
/** Tabelalarda yalnız türün genel adı yazar; komşular aynı yazıyı taşımasın diye her türün birkaç adı sırayla kullanılır. */
export const TABELA: Partial<Record<ShopKind, string[]>> = {
  kafe: ['Kafe', 'Kahve Evi', 'Çay ve Kahve', 'Kafe ve Tatlı', 'Kahveci'], restoran: ['Restoran', 'Lokanta', 'Kebapçı', 'Ev Yemekleri', 'Izgara'], bufe: ['Büfe', 'Dürümcü', 'Tostçu', 'Köfteci'],
  firin: ['Fırın', 'Pastane'], tatli: ['Tatlıcı', 'Baklavacı'], butik: ['Butik', 'Giyim', 'Moda Evi'], taki: ['Takı', 'Gümüşçü', 'Aksesuar'], hediyelik: ['Hediyelik', 'Hatıra Eşya', 'El İşi'],
  galeri: ['Sanat Galerisi', 'Çerçeveci', 'Resim Atölyesi'], muzik: ['Müzik Aletleri', 'Saz Evi', 'Gitar Atölyesi'], dokuma: ['Dokuma', 'Havlu ve Yazma', 'Kumaşçı'], bar: ['Müzik Salonu', 'Caz Salonu'], sarap: ['Mahzen'],
  deri: ['Deri'], market: ['Market'], kozmetik: ['Kozmetik'], otel: ['Otel', 'Konuk Evi'], cam: ['Cam Atölyesi'], lamba: ['Lambacı'], plak: ['Plakçı'], kitap: ['Kitabevi'], antika: ['Antika', 'İkinci El'],
  optik: ['Optik'], kuafor: ['Kuaför', 'Bakım Salonu'], iletisim: ['Telefoncu'], elektrik: ['Elektrikçi'], atolye: ['Atölye', 'Tamirci'],
};
const sayac: Partial<Record<ShopKind, number>> = {};
const cevre: Shop[] = DUKKANLAR.map(([kind, street, s, side]) => {
  const n = (sayac[kind] = (sayac[kind] ?? 0) + 1), adlar = TABELA[kind]!, name = adlar[(n - 1) % adlar.length];
  return { id: `${kind}-${n}`, kind, name, sign: name, street, s, side, source: HARITA, text: `${TURLER[kind as keyof typeof TURLER]}.${BILGI[kind] ? ' ' + BILGI[kind] : ''} Adı ve vitrini temsilîdir.` };
});
export const SHOPS: Shop[] = [
  { id: 'kahve', kind: 'kahve', name: 'Kahvehane', sign: 'Kahvehane', street: 'meydan', s: 74, side: 1,
    text: 'Kulenin dibinde. Oyunda masalarına oturup çay ya da kahve içebilirsin. Türk kahvesi kültürü 2013’te UNESCO Somut Olmayan Kültürel Miras listesine girdi. Adı, cephesi ve masaları temsilîdir.', source: { title: 'UNESCO — Turkish coffee culture and tradition', url: 'https://ich.unesco.org/en/RL/turkish-coffee-culture-and-tradition-00645' } },
  { id: 'simit', kind: 'simit', name: 'Simit arabası', sign: 'SİMİT', street: 'meydan', s: 259, side: 1,
    text: 'Susamlı simit İstanbul sokaklarının en tanıdık yiyeceğidir; seyyar camlı arabalarda satılır. Kule meydanında da sabahtan akşama simitçi bulunur.', source: { title: 'Wikipedia — Simit', url: 'https://en.wikipedia.org/wiki/Simit' } },
  { id: 'mevlevihane', kind: 'mevlevihane', name: 'Galata Mevlevîhanesi kapısı', sign: 'GALATA MEVLEVÎHANESİ', street: 'galip-dede', s: 100.5, side: 1,
    text: 'İstanbul’un ilk Mevlevîhanesi 1491’de kuruldu; bugün müzedir ve semâ törenleriyle bilinir. Gerçekte kuleden yaklaşık 400 m uzaktadır; oyunda caddenin ucuna kondu.', source: { title: 'Wikipedia — Galata Mevlevi House', url: 'https://en.wikipedia.org/wiki/Galata_Mevlevi_House' } },
  ...cevre,
];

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
