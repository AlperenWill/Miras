/**
 * Ayasofya — yapı ölçüleri, güneş, pencereler, bölgeler ve ilgi noktaları (saf; test edilir). Yürüyüş modeli walk.ts'de.
 * Koordinatlar (m, 1 birim = 1 m): +x apsis (doğu ucu), +z güney, y yukarı; kubbenin merkezi (0, ·, 0).
 * Ölçüler yayımlanmış yaklaşık değerlerdir (kubbe çapı ~31–32 m, tepe ~55 m, 40 pencere); lazer tarama verisi DEĞİLDİR.
 */
export type V3 = [number, number, number];
export const R = 15.5;                        // kubbe yarıçapı (çap ~31 m)
export const ARCH_Y = 26;                     // büyük kemerlerin üzengi seviyesi
export const RING_Y = ARCH_Y + R;             // kubbe kasnağı (41,5 m)
export const DOME_RISE = 14.1;                // kubbe basık: tepe ~55,6 m
export const APEX_Y = RING_Y + DOME_RISE;
export const PEND_R = R * Math.SQRT2;         // pandantif küresinin yarıçapı
export const GALLERY_Y = 13;                  // galeri döşemesi
export const AISLE_Z = 30;                    // dış duvar
export const NAVE_X = 2 * R;                  // yarım kubbelerle birlikte nef yarı uzunluğu (31 m)
// iki narteks: dış (x0…mid) ve iç (mid…x1); batı cephesi dış modelin (Sketchfab, CC BY) cephesiyle aynı hizada
export const NARTHEX = { x0: -57, mid: -50, x1: -33, h: 9.5 } as const;
/** Narteks tonozları: her iki narteks 9 bölmeli çapraz tonozla örtülü (gerçekte de 9 bölme; ölçüler yaklaşık).
 *  Tonoz, iki kesişen beşik tonozun birleşimidir: y = spring + rise · max(√(1−(x/a)²), √(1−(z/b)²)). Köşelerde `spring`, ortada `h − 0,05`. */
export const NARTHEX_VAULT = { spring: 7.2, bays: 9, z: 28, rooms: [[NARTHEX.x0, NARTHEX.mid - 0.5], [NARTHEX.mid + 0.5, NARTHEX.x1]] as [number, number][] } as const;
export function narthexVaultY(x: number, z: number): number {
  const V = NARTHEX_VAULT, rise = NARTHEX.h - 0.05 - V.spring, bay = (2 * V.z) / V.bays;
  const room = V.rooms.find(([a, b]) => x >= a && x <= b); if (!room) return V.spring;
  const a = (room[1] - room[0]) / 2, lx = (x - (room[0] + a)) / a;
  const k = Math.min(V.bays - 1, Math.max(0, Math.floor((z + V.z) / bay))), lz = (z + V.z - (k + 0.5) * bay) / (bay / 2);
  const e = (t: number) => Math.sqrt(Math.max(0, 1 - Math.min(1, t * t)));
  return V.spring + rise * Math.max(e(lx), e(lz));
}
export const DOME_WINDOWS = 40;
/** Yapının ekseni: apsis güneydoğuya bakar (pusula ~123°) */
export const AXIS_BEARING = 123;

const rad = Math.PI / 180;
/** İstanbul (41°K) için ekinoks gününde güneş: yükseklik ve pusula yönü (derece) */
export function sunPosition(hour: number): { elevation: number; bearing: number } {
  const lat = 41 * rad, H = (hour - 13.07) * 15 * rad;   // yerel güneş öğlesi ~13:04 (UTC+3)
  const sinEl = Math.cos(lat) * Math.cos(H), el = Math.asin(sinEl);
  const az = Math.atan2(-Math.sin(H), -Math.sin(lat) * Math.cos(H));   // kuzeyden saat yönünde
  return { elevation: el / rad, bearing: ((az / rad) + 360) % 360 };
}
/** Güneşe doğru birim vektör, yapı koordinatlarında */
export function sunVector(hour: number): V3 {
  const { elevation, bearing } = sunPosition(hour), el = elevation * rad, a = (bearing - AXIS_BEARING) * rad;
  // a = 0 → apsis yönü (+x); a = 90° → güney-batıya doğru (+z)
  return [Math.cos(el) * Math.cos(a), Math.sin(el), Math.cos(el) * Math.sin(a)];
}

/** Kubbe eteğindeki 40 pencere: konum ve dışa bakan normal */
export function domeWindows(): { pos: V3; n: V3; angle: number }[] {
  return Array.from({ length: DOME_WINDOWS }, (_, i) => {
    const a = ((i + 0.5) / DOME_WINDOWS) * Math.PI * 2, r = R * 0.985;
    return { pos: [Math.cos(a) * r, RING_Y + 1.7, Math.sin(a) * r] as V3, n: [Math.cos(a), 0.15, Math.sin(a)] as V3, angle: a };
  });
}
/** Kuzey ve güney timpanon duvarlarındaki pencereler (iki sıra: 7 + 5) */
export function tympanumWindows(): { pos: V3; n: V3 }[] {
  const out: { pos: V3; n: V3 }[] = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) out.push({ pos: [-10.5 + i * 3.5, 29, s * (TYMP_Z + 0.1)], n: [0, 0, s] });
    for (let i = 0; i < 5; i++) out.push({ pos: [-7 + i * 3.5, 34.5, s * (TYMP_Z + 0.1)], n: [0, 0, s] });
  }
  return out;
}
export interface Shaft { from: V3; to: V3; strength: number }
/**
 * Işık huzmeleri: güneşe bakan her pencereden güneşin tersine doğru bir ışın; zemine (y=0) ya da nefin karşı duvarına kadar.
 * strength = pencere normali · güneş (0..1) — pencere güneşe ne kadar dönükse huzme o kadar güçlü.
 */
export function shafts(hour: number): Shaft[] {
  const s = sunVector(hour); if (s[1] <= 0.03) return [];
  const out: Shaft[] = [];
  for (const w of [...domeWindows(), ...tympanumWindows()]) {
    const nl = Math.hypot(...w.n), d = (w.n[0] * s[0] + w.n[1] * s[1] + w.n[2] * s[2]) / nl;
    if (d < 0.2) continue;
    let t = w.pos[1] / s[1];                                           // zemine kadar
    // nefin yan sınırı (galeri/arkad hattı |z| = R) ve uçları (|x| = 2R): hangisi önce
    if (Math.abs(s[2]) > 1e-6) { const tz = (w.pos[2] + Math.sign(s[2]) * R) / s[2]; if (tz > 0.5) t = Math.min(t, tz); }
    if (Math.abs(s[0]) > 1e-6) { const tx = (w.pos[0] + Math.sign(s[0]) * NAVE_X) / s[0]; if (tx > 0.5) t = Math.min(t, tx); }
    out.push({ from: w.pos, to: [w.pos[0] - s[0] * t, w.pos[1] - s[1] * t, w.pos[2] - s[2] * t], strength: Math.min(1, (d - 0.2) / 0.6) });
  }
  return out;
}

/* ---------- plan: eksedralar ve arkadlar ----------
 * Doğu ve batı yarım kubbelerin altında ikişer eksedra (köşelerde yarım daire nişler): merkezleri büyük yarım dairenin üzerinde,
 * yarıçapları EXEDRA_R. Nişin duvarı iki dairenin kesişim noktaları arasında dışa doğru uzanır. */
export const EXEDRA_R = 5.5;
export const EXEDRA_A = 0.82;                                        // yarım kubbe merkezinden, eksenden açı
export const EXEDRA_SPRING = 19.5;                                   // niş yarım kubbesinin üzengisi
export const EXEDRA_HALF = Math.PI - Math.acos(EXEDRA_R / (2 * R));  // niş yayının yarı açısı (niş merkezinden)
export const EXEDRA_GAP = 2 * Math.asin(EXEDRA_R / (2 * R));         // büyük duvardaki açıklığın yarı açısı
export interface Exedra { sx: number; sz: number; c: [number, number]; theta: number }
export function exedrae(): Exedra[] {
  const out: Exedra[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const dx = sx * Math.cos(EXEDRA_A), dz = sz * Math.sin(EXEDRA_A);
    out.push({ sx, sz, c: [sx * R + R * dx, R * dz], theta: Math.atan2(dz, dx) });
  }
  return out;
}
/** Niş yayı üzerindeki nokta: t = 0…1 */
export const exedraPoint = (e: Exedra, t: number): [number, number] => { const a = e.theta - EXEDRA_HALF + 2 * EXEDRA_HALF * t; return [e.c[0] + Math.cos(a) * EXEDRA_R, e.c[1] + Math.sin(a) * EXEDRA_R]; };
/** Nef arkadları (kuzey/güney, ayaklar arasında x = ±BAY): zeminde 5 kemer / 4 sütun, galeride 7 kemer / 6 sütun */
export const BAY = 12;
export const ARCADE = { ground: { arches: 5, spring: 10 }, gallery: { arches: 7, spring: 20.9, parapet: 1.1 }, top: 23.8 } as const;
export const EXEDRA_ARCADE = { ground: { arches: 3, spring: 9 }, gallery: { arches: 7, spring: 17.6 } } as const;
/** Timpanon duvarı büyük kemerin içinde geri çekilmiştir: kemer alnı derin görünür */
export const TYMP_Z = R + 2.2;

/* ---------- sütunlar (arkadlardan türetilir; gerçek yapıda yaygın olarak 107 sütun sayılır, burada 76) ---------- */
export type Marble = 'verd' | 'porphyry' | 'white';
export interface Column { pos: V3; h: number; r: number; kind: Marble }
export function columns(): Column[] {
  const out: Column[] = [], g = ARCADE.ground.arches, u = ARCADE.gallery.arches;
  for (const s of [-1, 1]) {
    for (let i = 1; i < g; i++) out.push({ pos: [-BAY + (2 * BAY * i) / g, 0, s * R], h: ARCADE.ground.spring - 0.2, r: 0.62, kind: 'verd' });     // nef: yeşil Tesalya mermeri
    for (let i = 1; i < u; i++) out.push({ pos: [-BAY + (2 * BAY * i) / u, GALLERY_Y, s * R], h: ARCADE.gallery.spring - GALLERY_Y - 0.2, r: 0.42, kind: 'verd' });
    for (const x of [-22, -10, 2, 14, 24]) out.push({ pos: [x, 0, s * 23], h: 9.6, r: 0.5, kind: 'white' });                  // yan nef
    for (const x of [-22, -10, 2, 14, 24]) out.push({ pos: [x, GALLERY_Y, s * 23.5], h: 7.2, r: 0.4, kind: 'white' });        // galeri içi
  }
  // eksedralar: zeminde iki porfir sütun, galeride altı yeşil sütun (niş yayı üzerinde)
  for (const e of exedrae()) {
    const eg = EXEDRA_ARCADE.ground.arches, eu = EXEDRA_ARCADE.gallery.arches;
    for (let i = 1; i < eg; i++) { const [x, z] = exedraPoint(e, i / eg); out.push({ pos: [x, 0, z], h: EXEDRA_ARCADE.ground.spring - 0.2, r: 0.6, kind: 'porphyry' }); }
    for (let i = 1; i < eu; i++) { const [x, z] = exedraPoint(e, i / eu); out.push({ pos: [x, GALLERY_Y, z], h: EXEDRA_ARCADE.gallery.spring - GALLERY_Y - 0.2, r: 0.34, kind: 'verd' }); }
  }
  return out;
}
export const PIERS: V3[] = [[-R, 0, -18.5], [R, 0, -18.5], [-R, 0, 18.5], [R, 0, 18.5]];

/* ---------- bölgeler (ses ve göz uyumu için) ---------- */
export type Zone = 'avlu' | 'narteks' | 'nef' | 'apsis' | 'galeri';
export function zoneAt(p: V3): Zone {
  if (p[1] > GALLERY_Y) return 'galeri';
  if (p[0] < NARTHEX.x0 - 0.8) return 'avlu';
  if (p[0] < NARTHEX.x1 + 1.5) return 'narteks';
  if (p[0] > 17) return 'apsis';
  return 'nef';
}
/** Gözün uyum sağlayacağı pozlama (ton eşleme çarpanı): karanlık narteks → yüksek, aydınlık nef → düşük */
export const EXPOSURE: Record<Zone, number> = { avlu: 0.8, narteks: 2.6, nef: 0.95, apsis: 1.05, galeri: 1.25 };
export const ADAPT_SECONDS = 2.2;
/** Göz uyumu: pozlama hedefe üstel yaklaşır; karanlıktan aydınlığa geçişte ilk an göz kamaşır (pozlama hâlâ yüksek) */
export const adapt = (current: number, target: number, dt: number) => current + (target - current) * (1 - Math.exp(-dt / (ADAPT_SECONDS / 3)));

/* ---------- ilgi noktaları ---------- */
export type PoiKind = 'mozaik' | 'sutun' | 'mimari' | 'osmanli';
export interface Poi { id: string; kind: PoiKind; rail: 'zemin' | 'galeri'; name: string; era: string; pos: V3; radius: number; zoomFrom?: V3; text: string; source: { title: string; url: string } }
const SRC = {
  whe: { title: 'World History Encyclopedia — Hagia Sophia', url: 'https://www.worldhistory.org/Hagia_Sophia/' },
  brit: { title: 'Britannica — Hagia Sophia: Architecture', url: 'https://www.britannica.com/topic/Hagia-Sophia/Architecture' },
  live: { title: 'Live Science — Hagia Sophia: Facts, History & Architecture', url: 'https://www.livescience.com/27574-hagia-sophia.html' },
  unesco: { title: 'UNESCO — Historic Areas of Istanbul', url: 'https://whc.unesco.org/en/list/356/' },
  deesis: { title: 'hagiasophia.com — Deesis Mosaic', url: 'https://www.hagiasophia.com/hagia-sophia-mosaics' },
  comn: { title: 'hagiasophia.com — Comnenus Mosaic', url: 'https://www.hagiasophia.com/comnenus' },
  trwiki: { title: 'Vikipedi — Ayasofya', url: 'https://tr.wikipedia.org/wiki/Ayasofya' },
  hs: { title: 'Wikipedia — Hagia Sophia', url: 'https://en.wikipedia.org/wiki/Hagia_Sophia' },
  hsr: { title: 'Wikipedia — Hagia Sophia: Mosaics (Seraphim)', url: 'https://en.wikipedia.org/wiki/Hagia_Sophia#Mosaics' },
  utah: { title: 'University of Utah, Marriott Library — South gallery imperial portrait mosaics', url: 'https://collections.lib.utah.edu/ark:/87278/s62n8fht' },
};
/* ---------- iç ayrıntılar (v17): yerleşim sabitleri. Konumlar yaklaşıktır; plan stilize olduğu için bu modele uyarlanmıştır. ---------- */
/** Bergama küpleri: nefin batı ucunda, İmparator Kapısı'nın iki yanında (III. Murad döneminde Bergama'dan getirildi) */
export const URNS: V3[] = [[-25.2, 0, -6.2], [-25.2, 0, 6.2]];
export const URN_R = 0.95;
/** Hünkâr mahfili: mihrabın solunda (apsis ağzı ile kuzeydoğu eksedrası arasında), sütunlar üstünde yaldızlı kafesli bölme; yüzü nefe dönük */
export const LODGE = { x: 26.2, z: -6.8, rot: -1.0, w: 6, d: 3 } as const;
/** Terleyen (dilek) sütunu: kuzeybatıda, alt kısmı bronz kaplı, ortasında delik */
export const WEEPING: V3 = [-28.2, 0, -20.5];
/** I. Mahmud kütüphanesi (1739): güney yan nefte bronz şebekeli bölüm (x0..x1, z0..z1; konum yaklaşık) */
export const LIBRARY = { x0: 8.6, x1: 19, z0: 23.9, z1: 29.4, h: 4.2 } as const;
/** Küçük iç engeller (yürüyüş): daire [x, z, yarıçap] */
export const INTERIOR_DISCS: [number, number, number][] = [...URNS.map((u) => [u[0], u[2], URN_R] as [number, number, number]), [WEEPING[0], WEEPING[2], 0.7]];
/** Dönük dikdörtgen içinde mi (hünkâr mahfili) */
export function inLodge(x: number, z: number, pad: number) {
  const dx = x - LODGE.x, dz = z - LODGE.z, c = Math.cos(LODGE.rot), s = Math.sin(LODGE.rot);
  const lx = dx * c - dz * s, lz = dx * s + dz * c;   // yerel eksen: x boyu, z derinlik
  return Math.abs(lx) < LODGE.w / 2 + pad && Math.abs(lz) < LODGE.d / 2 + pad;
}
export const inLibrary = (x: number, z: number, pad: number) => x > LIBRARY.x0 - pad && x < LIBRARY.x1 + pad && z > LIBRARY.z0 - pad && z < LIBRARY.z1 + pad;
/** Serafimler pandantif ortasında (Interior.tsx ile aynı: eksenden 17,2 m çapraz) */
const SERAPH_D = 17.2 / Math.SQRT2, SERAPH_Y = ARCH_Y + Math.sqrt(2 * R * R - 17.2 * 17.2);

export const MIHRAB: V3 = [34.6, 0, 1.6];
export const MINBAR: V3 = [26.5, 0, 8];
/** Büyük müezzin mahfili (III. Murad dönemi): sütunlar üstünde kemerli beyaz mermer platform. c: merkez (x, z), w × d taban, rot: y dönüşü, h: döşeme yüksekliği.
 *  Yeri: güneydoğu ana ayağın önünde, omphalionun doğusunda; uzun yüzü nefe (batıya) dönük, kuzey–güney uzanır
 *  (kullanıcının omphaliondan doğuya bakan fotoğrafı; https://mcid.mcah.columbia.edu/node/1675 "Muezzin's Tribune": güney ve doğu ayaklar).
 *  Ölçüler kestirildi, **ölçülmedi**. */
export const MAHFILS: { c: [number, number]; w: number; d: number; rot: number; h: number; arches: number }[] = [
  { c: [15, 10.9], w: 8.8, d: 4, rot: Math.PI / 2, h: 2.8, arches: 5 },
];
export const APSE = { half: 0.37, r: R * Math.sin(0.37), cx: R + R * Math.cos(0.37), springY: ARCH_Y - R * Math.sin(0.37) } as const;
const PORPHYRY_AT: V3 = (([x, z]) => [x, 4.5, z] as V3)(exedraPoint(exedrae()[2], 1 / 3));
export const POIS: Poi[] = [
  { id: 'imparator-kapisi', kind: 'mimari', rail: 'zemin', name: 'İmparator Kapısı', era: 'Bizans · 6. yüzyıl', pos: [-31.5, 4.2, 0], radius: 2.6,
    text: 'Narteksten ana mekâna açılan orta kapı yalnızca imparatora ayrılmıştı. Karanlık narteksten buradan geçen göz, kubbenin altındaki ışıkla bir an kamaşır. Kapının üstündeki mozaikte tahtta oturan İsa’nın önünde secdeye kapanmış bir imparator (büyük olasılıkla VI. Leon) ve iki yanda madalyonlar içinde Meryem ile Cebrail görülür.', source: SRC.whe },
  { id: 'kubbe', kind: 'mimari', rail: 'zemin', name: 'Ana kubbe', era: 'Bizans · 537 / 562', pos: [0, RING_Y + 6, 0], radius: 9, zoomFrom: [0, 1.7, 0.01],
    text: 'Kubbenin tepesi zeminden yaklaşık 55 metre yüksekte; çapı kaynaklara göre 31–32 metre. Eteğindeki 40 pencere, kubbeyi ışıkta yüzüyormuş gibi gösterir. 537’de tamamlanan ilk kubbe çökünce 562’de daha dik biçimde yeniden yapıldı. Ortadaki hat madalyonunda Nur suresinin 35. ayeti (“Allah göklerin ve yerin nurudur…”) yazılıdır; 19. yüzyıl onarımında eklendi.', source: SRC.brit },
  { id: 'pandantif', kind: 'mimari', rail: 'zemin', name: 'Pandantifler', era: 'Bizans · 6. yüzyıl', pos: [10.5, 33, -10.5], radius: 4.5,
    text: 'Yuvarlak kubbeyi kare mekâna oturtan dört küresel üçgen. Bu ölçekte ilk kez burada kullanıldı; kubbenin yükü dört büyük ayağa buradan aktarılır.', source: SRC.brit },
  { id: 'yesil-sutun', kind: 'sutun', rail: 'zemin', name: 'Yeşil Tesalya sütunları', era: 'Bizans · 6. yüzyıl', pos: [-2.4, 4.5, R], radius: 1.6,
    text: 'Nefin iki yanındaki arkadları yeşil damarlı Tesalya mermerinden (verd antique) sütunlar taşır. Sütunlar ve mermerler imparatorluğun dört bir yanından getirildi.', source: SRC.live },
  { id: 'porfir', kind: 'sutun', rail: 'zemin', name: 'Porfir sütunlar', era: 'Bizans · 6. yüzyıl', pos: PORPHYRY_AT, radius: 1.7,
    text: 'Köşelerdeki yarım daire nişlerde (eksedra) koyu mor porfir sütunlar durur. Porfir, Mısır’dan çıkarılan ve imparatorlukla özdeşleşen bir taştı.', source: SRC.whe },
  { id: 'omphalion', kind: 'mimari', rail: 'zemin', name: 'Omphalion', era: 'Bizans', pos: [9, 0.05, 8.5], radius: 2.6, zoomFrom: [7.5, 1.7, 3.5],
    text: 'Zemindeki renkli mermer dairelerden oluşan bu kare, Bizans imparatorlarının taç giyme törenlerinde durduğu yer olarak kabul edilir.', source: SRC.whe },
  { id: 'hat-levha', kind: 'osmanli', rail: 'zemin', name: 'Hat levhaları', era: 'Osmanlı · 19. yüzyıl', pos: [R - 0.9, 21.5, -(R - 0.9)], radius: 4,
    text: 'Galeri hizasına asılı sekiz dev yuvarlak levha 19. yüzyılda eklendi. Üzerlerinde Allah, Muhammed, dört halife (Ebubekir, Ömer, Osman, Ali), Hasan ve Hüseyin adları yazar. Buradaki yazılar sade bir canlandırmadır; Kazasker Mustafa İzzet Efendi’nin özgün hattı kopyalanmamıştır.', source: SRC.unesco },
  { id: 'apsis-mozaigi', kind: 'mozaik', rail: 'zemin', name: 'Apsis mozaiği: Meryem ve Çocuk İsa', era: 'Bizans · 9. yüzyıl', pos: [34.4, 23, 0], radius: 3.6,
    text: 'Apsis yarım kubbesindeki mozaik, zeminden yaklaşık 30 metre yüksektedir ve figür yaklaşık 4 metre boyundadır. Altın zemin, pencerelerden gelen ışıkla gün boyunca farklı parlar.', source: SRC.live },
  { id: 'mihrap', kind: 'osmanli', rail: 'zemin', name: 'Mihrap', era: 'Osmanlı', pos: [MIHRAB[0] - 0.6, 3, MIHRAB[2]], radius: 2.6,
    text: 'Mihrap apsisin tam ortasında değil, biraz güneye kaydırılmıştır: Bizans yapısının ekseni güneydoğuya, kıble ise Mekke’ye bakar. Aradaki bu küçük açı, iki dönemin aynı mekânda nasıl buluştuğunu gösterir.', source: SRC.unesco },
  { id: 'minber', kind: 'osmanli', rail: 'zemin', name: 'Minber', era: 'Osmanlı', pos: [26.5, 5, 8], radius: 2.6,
    text: 'Mihrabın sağındaki mermer minber Osmanlı döneminde eklendi. Yüksek ve dar gövdesi, Bizans apsisine yaslanmadan kıbleye doğru çevrilidir.', source: SRC.unesco },
  { id: 'deisis', kind: 'mozaik', rail: 'galeri', name: 'Deisis mozaiği', era: 'Bizans · büyük olasılıkla 1261 sonrası', pos: [-14, GALLERY_Y + 2.7, 29.8], radius: 3,
    text: 'Ortada İsa, iki yanında Meryem ve Vaftizci Yahya. Güney galerideki bu pano 1933’te ortaya çıkarıldı. Çoğu uzmana göre 1261’den sonra yapıldı; tarihlemesi tartışmalıdır. Panonun alt bölümü günümüze ulaşmamıştır.', source: SRC.deesis },
  { id: 'zoe', kind: 'mozaik', rail: 'galeri', name: 'İmparatoriçe Zoe mozaiği', era: 'Bizans · 11. yüzyıl', pos: [30.8, GALLERY_Y + 2.7, 19.5], radius: 2.6,
    text: 'İsa, IX. Konstantinos Monomakhos ile İmparatoriçe Zoe arasında. Pano ilk yapıldığında büyük olasılıkla Zoe’nin ilk eşini gösteriyordu; imparatorun yüzü sonradan değiştirildi.', source: SRC.utah },
  { id: 'komnenos', kind: 'mozaik', rail: 'galeri', name: 'Komnenos mozaiği', era: 'Bizans · yaklaşık 1118–1134', pos: [30.8, GALLERY_Y + 2.7, 25.5], radius: 2.6,
    text: 'Meryem ve Çocuk İsa, II. İoannes Komnenos ile İmparatoriçe Eirene arasında; yan duvarda oğulları Aleksios. Zoe panosunun hemen yanındadır.', source: SRC.comn },
  { id: 'seraf', kind: 'mozaik', rail: 'zemin', name: 'Serafimler (altı kanatlı melekler)', era: 'Bizans · doğudaki ikisi mozaik, batıdakiler 19. yüzyıl boyaması', pos: [SERAPH_D, SERAPH_Y, -SERAPH_D], radius: 3.4,
    text: 'Dört pandantifte altı kanatlı melek (serafim) tasvirleri var. Osmanlı döneminde yüzleri örtüldü. 2009’daki restorasyonda kuzeydoğu pandantifteki serafın yüzü açıldı; diğerlerinin yüzü hâlâ örtülüdür. Bu modelde örtüler altın yıldızla gösterilir.', source: SRC.hsr },
  { id: 'bergama-kupleri', kind: 'osmanli', rail: 'zemin', name: 'Bergama küpleri', era: 'Helenistik dönem · 16. yüzyılda getirildi', pos: [URNS[1][0], 1.2, URNS[1][2]], radius: 1.6,
    text: 'Tek parça mermerden oyulmuş iki büyük küp, III. Murad döneminde (1574–1595) Bergama’dan getirilip nefin batı ucuna, girişin iki yanına konuldu. Helenistik döneme tarihlenir; içlerine konan su musluklardan dağıtılırdı. Modeldeki boyutlar yaklaşıktır.', source: SRC.trwiki },
  { id: 'hunkar-mahfili', kind: 'osmanli', rail: 'zemin', name: 'Hünkâr mahfili', era: 'Osmanlı · 1847–1849', pos: [LODGE.x, 3.8, LODGE.z], radius: 2.8,
    text: 'Mihrabın solunda, sütunlar üzerinde yükselen yaldızlı kafesli bölme. Padişah namazı burada, kalabalıktan ayrı kılardı. Bugünkü mahfil Sultan Abdülmecid döneminde Fossati kardeşlerin onarımı sırasında yapıldı.', source: SRC.trwiki },
  { id: 'terleyen-sutun', kind: 'sutun', rail: 'zemin', name: 'Terleyen sütun', era: 'Bizans · efsane', pos: [WEEPING[0], 1.5, WEEPING[2]], radius: 1.4,
    text: 'Kuzeybatıdaki bu sütunun alt kısmı bronz levhalarla kaplıdır ve ortasında bir delik vardır. Taşın sürekli nemli olması yüzyıllardır efsanelere konu olmuş; ziyaretçiler başparmağını deliğe koyup dilek tutar. Dilek sütunu ya da Aziz Gregorios sütunu da denir.', source: SRC.hs },
  { id: 'mahmud-kutuphanesi', kind: 'osmanli', rail: 'zemin', name: 'I. Mahmud Kütüphanesi', era: 'Osmanlı · 1739', pos: [(LIBRARY.x0 + LIBRARY.x1) / 2, 2, LIBRARY.z0], radius: 2.8,
    text: 'Sultan I. Mahmud’un 1739’da güney yan nefte yaptırdığı kütüphane, bronz şebekeli bir bölmenin arkasındadır. İçinde çinili okuma salonu ve kitap dolapları bulunur; kitaplar bugün Süleymaniye Kütüphanesi’ndedir. Modelde konum ve ölçü yaklaşıktır.', source: SRC.trwiki },
  { id: 'mermer-kaplama', kind: 'mimari', rail: 'zemin', name: 'Mermer kaplamalar', era: 'Bizans · 6. yüzyıl', pos: [-12, 2.2, AISLE_Z - 0.1], radius: 2.2,
    text: 'Alt duvarlar ince kesilmiş mermer levhalarla kaplıdır. Aynı bloktan art arda kesilen levhalar kitap sayfası gibi açılarak yan yana konur; damarlar simetrik desenler oluşturur. Çerçeve şeritleri farklı renkte taşlardandır.', source: SRC.brit },
];

/** Hedef ne kadar uzaksa görüş açısı o kadar daralır (dürbün etkisi) */
export const inspectFov = (dist: number, radius: number) => Math.max(9, Math.min(42, (2 * Math.atan((radius * 1.25) / Math.max(1, dist)) * 180) / Math.PI));
