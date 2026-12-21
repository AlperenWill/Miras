/**
 * Kule içi katlar (-1 … 8). Kat adları müzedeki kat totemlerinden okundu (Google Street View, Nisan 2023 fotoğrafları).
 * Eşya yerleşimi fotoğraflara göre temsilîdir; oda yuvarlak çizilir (gerçek planı ölçülmedi). Görev yok: katlar gezilir,
 * eşyalar E ile incelenir, asansörle kat değiştirilir. 8. kattan terasa, 0. kattan meydana çıkılır.
 */
export type ItemKind =
  | 'vitrin' | 'pano' | 'kitabe' | 'amfora' | 'zincir' | 'ekran' | 'maket' | 'masa' | 'gravur' | 'raf' | 'aski' | 'kilim' | 'kapi' | 'gise';

export interface FloorItem {
  id: string; kind: ItemKind; name: string; text?: string;
  /** Duvar boyunca açı (rad; 0 = +x, π/2 = +z/güney). Merkezde duran eşyalarda angle yok, at kullanılır. */
  angle?: number; at?: [number, number];
  /** kapi: nereye çıkar */
  to?: 'meydan' | 'teras';
}
export interface FloorDef { n: number; name: string; plaster: boolean; windows: number; items: FloorItem[] }

export const ROOM_R = 5.6;
export const ROOM_H = 3.6;
export const ELEVATOR_ANGLE = -Math.PI / 2;       // kuzey duvar
export const ELEVATOR_REACH = 2.2;
export const ITEM_REACH = 2.6;
export const ITEM_LOOK = 0.6;
export const WALL_ITEM_R = ROOM_R - 0.55;
/** Siyah çelik, düz kollu merdiven: asansörün solunda duvar boyunca (temsilî yer). Merkez açı, duvardan uzaklık, boy. */
export const STAIR_ANGLE = ELEVATOR_ANGLE - 0.68;
/** 8. kat ile teras arasındaki kapılar (rad). Kule modelinin teras duvarında 16 kemer var, ortaları (k + ½)·22,5° (GLB'den okundu);
 *  kapılar asansör ve merdivenden uzak beş kemerde. İlki ana kapı (ışıklı paspas). */
export const TERRACE_DOORS = [4.5, 6.5, 2.5, 0.5, -1.5].map((k) => (k * Math.PI) / 8);
export const STAIR_R = ROOM_R - 0.75;
export const STAIR_LEN = 3.4;

const WP = { title: 'Wikipedia — Galata Tower', url: 'https://en.wikipedia.org/wiki/Galata_Tower' };
export const FLOOR_SOURCE = WP;

export const FLOORS: FloorDef[] = [
  { n: -1, name: 'Müze mağazası (alt kat)', plaster: false, windows: 0, items: [
    { id: 'k-1-raf', kind: 'raf', angle: 0.4, name: 'Hediyelik raflar', text: 'Totemde -1. kat müze mağazası olarak geçer. Bu katın fotoğrafı yok; düzen temsilîdir.' },
    { id: 'k-1-kilim', kind: 'kilim', angle: 2.6, name: 'Dokuma sergisi', text: 'Müze mağazalarında el dokuması kilim ve yazmalar satılır. Bu katın içi doğrulanmadı; temsilîdir.' },
  ] },
  { n: 0, name: 'Giriş', plaster: false, windows: 0, items: [
    { id: 'k0-gise', kind: 'gise', angle: 0.5, name: 'Giriş ve bilet kontrolü', text: 'Kuleye yan taraftaki taş merdivenle çıkılıp kapıdan girilir. Kapının üstünde mermer kitabe vardır. Giriş holünün içi fotoğraflanmadı; bu düzen temsilîdir.' },
    { id: 'k0-pano', kind: 'pano', angle: 2.7, name: 'Galata Kulesi', text: 'Kule 1348’de Cenevizliler tarafından "Christea Turris" (İsa Kulesi) adıyla, Galata surlarının en yüksek noktası olarak yapıldı. Bugün Kültür ve Turizm Bakanlığı’na bağlı bir müzedir.' },
    { id: 'k0-cikis', kind: 'kapi', angle: Math.PI / 2, name: 'Meydana çık', to: 'meydan' },
  ] },
  { n: 1, name: 'Müze mağazası', plaster: false, windows: 1, items: [
    { id: 'k1-kilim', kind: 'kilim', angle: 3.4, name: 'Kilim dolabı', text: 'Ahşap dolapta asılı kilim ve heybeler: Anadolu dokumalarından örnekler. (Fotoğrafa göre)' },
    { id: 'k1-aski', kind: 'aski', at: [0.6, -2.2], name: 'İstanbul tişörtleri', text: 'Asansörlerin önünde kırmızı "İstanbul" tişörtleri asılı bir askı durur. (Fotoğrafa göre)' },
    { id: 'k1-raf', kind: 'raf', angle: 5.75, name: 'Seramik rafları', text: 'Ahşap ve çelik raflarda seramik tabaklar ve kutular sergilenir. (Fotoğrafa göre)' },
    { id: 'k1-blok', kind: 'masa', at: [1.6, 0.9], name: 'Taş sergi bloğu', text: 'Beyaz taş bir bloğun üstüne yeşil bir yazma serilmiş. (Fotoğrafa göre)' },
  ] },
  { n: 2, name: 'Simülasyon alanı', plaster: false, windows: 1, items: [
    { id: 'k2-ekran', kind: 'ekran', angle: Math.PI / 2, name: 'Hezârfen Ahmed Çelebi', text: 'Evliya Çelebi’ye göre Hezârfen Ahmed Çelebi 17. yüzyılda kartal kanadına benzer kanatlarla Galata Kulesi’nden atlayıp Üsküdar’a süzüldü. Olayı başka bir kaynak doğrulamaz; bir efsane olarak anlatılır. Video duvarında canlandırması oynar.' },
    { id: 'k2-rasat', kind: 'masa', angle: 3.5, name: 'Rasathane dönemi', text: '16. yüzyılda Takiyüddin, III. Murad döneminde İstanbul’da bir rasathane kurdu. Sergide usturlap ve pusula gibi gözlem aletleri ile rasathane minyatürü yer alır. Kulenin bu dönemde gözlem için kullanıldığı iddia edilir; kesin değildir.' },
  ] },
  { n: 3, name: 'Süreli sergi alanı', plaster: false, windows: 1, items: [
    { id: 'k3-totem', kind: 'pano', at: [0, 0.6], name: 'Geçmişten Günümüze Galata Kulesi', text: 'İstanbul Kitaplığı arşivinden seçilen gravür ve fotoğraflarla kulenin değişimi: Ceneviz dönemindeki konik külah, Osmanlı döneminde yangın gözetleme kulesi ve 1960’lardaki onarım.' },
    { id: 'k3-gravur', kind: 'gravur', angle: 3.3, name: 'Gravürler', text: 'Tel ızgaraya asılı gravürler Galata’yı yabancı gezginlerin gözünden gösterir. (Fotoğrafa göre)' },
    { id: 'k3-foto', kind: 'gravur', angle: 0.2, name: 'Eski fotoğraflar', text: 'Duvara tellerle asılı siyah-beyaz fotoğraflar 19. ve 20. yüzyılda kuleyi gösterir. (Fotoğrafa göre)' },
  ] },
  { n: 4, name: 'Galata ve surları', plaster: false, windows: 1, items: [
    { id: 'k4-kitabe', kind: 'kitabe', angle: 2.85, name: 'Ceneviz kitabeleri', text: 'Galata surlarından gelen mermer kitabeler: üstlerinde Ceneviz kalkanları, Ceneviz podestàlarının armaları ve Latince yazıtlar var.' },
    { id: 'k4-amfora', kind: 'amfora', angle: 3.33, name: 'Amforalar', text: 'Tuğla tonozlu nişte, siyah çelik bir çerçeveye asılı beş amfora. Amforalar zeytinyağı ve şarap taşımada kullanılırdı.' },
    { id: 'k4-zincir', kind: 'zincir', angle: Math.PI / 2, name: 'Haliç zinciri', text: 'Bizans, Haliç’in ağzını dev bir zincirle kapatırdı. 1453’te Fatih Sultan Mehmet gemileri karadan yürüterek zinciri aştı. Sergide zincirden bir parça bulunur.' },
    { id: 'k4-dock', kind: 'kitabe', angle: 0.4, name: 'Docks et Ateliers kitabesi', text: '"Docks et Ateliers du Haut Bosphore, 20 Décembre 1912" yazan mermer kitabe: Boğaz’daki bir tersane ve atölye şirketinin kuruluşunu anar.' },
    { id: 'k4-pano', kind: 'pano', angle: 5.6, name: 'Galata ve Ceneviz dönemi', text: 'Galata, 1267’den 1453’e kadar Ceneviz kolonisiydi. Cenevizliler bölgeyi surlarla çevirdi; kule bu surların en yüksek noktasıydı.' },
  ] },
  { n: 5, name: 'İstanbul ve Galata', plaster: false, windows: 2, items: [
    { id: 'k5-vitrin1', kind: 'vitrin', angle: 2.8, name: 'Seramik buluntular', text: 'Galata’daki kazılardan çıkan sırlı seramik kâse ve tabaklar. Modern cam vitrinlerde sergilenir.' },
    { id: 'k5-vitrin2', kind: 'vitrin', angle: 3.4, name: 'Bizans ve Ceneviz kapları', text: 'Pişmiş toprak kaplar, kandiller ve tabaklar: Galata’nın günlük hayatından izler.' },
    { id: 'k5-vitrin3', kind: 'vitrin', angle: 0.3, name: 'Osmanlı dönemi buluntuları', text: 'Osmanlı dönemine ait seramikler ve küçük buluntular.' },
  ] },
  { n: 6, name: 'Geçiş alanı', plaster: true, windows: 5, items: [
    { id: 'k6-pano', kind: 'pano', angle: 3.2, name: 'Yangın kulesi', text: 'Osmanlı döneminde kule, İstanbul’da yangın gözetleme kulesi olarak kullanıldı; 1794 ve 1831 yangınlarında hasar gördü. Bu katın fotoğrafı yok; pano temsilîdir.' },
  ] },
  { n: 7, name: 'İstanbul maketi', plaster: true, windows: 8, items: [
    { id: 'k7-maket', kind: 'maket', at: [0, 0.4], name: 'İstanbul maketi', text: 'Cam fanusla çevrili büyük yuvarlak bir maket, tarihi yarımadayı, Haliç’i ve Galata’yı gösterir. Dokunmatik ekranlarla yapılar seçilip tanıtılır.' },
  ] },
  { n: 8, name: 'Seyir terası salonu', plaster: true, windows: 0, items: [
    { id: 'k8-teras', kind: 'kapi', angle: TERRACE_DOORS[0], name: 'Terasa çık', to: 'teras' },
  ] },
];

export const floorDef = (n: number) => FLOORS.find((f) => f.n === n) ?? FLOORS[1];
export const ELEVATOR_POS: [number, number] = [Math.cos(ELEVATOR_ANGLE) * (ROOM_R - 0.8), Math.sin(ELEVATOR_ANGLE) * (ROOM_R - 0.8)];
/** Eşyanın zemindeki konumu (bakılan nokta) */
export function itemPos(it: FloorItem): [number, number] {
  if (it.at) return it.at;
  const a = it.angle ?? 0, r = it.kind === 'kapi' ? ROOM_R - 0.3 : WALL_ITEM_R;
  return [Math.cos(a) * r, Math.sin(a) * r];
}
/** Ortada duran eşyaların çarpışma çemberleri */
export function itemCircles(f: FloorDef) {
  const tx = -Math.sin(STAIR_ANGLE), tz = Math.cos(STAIR_ANGLE), cx = Math.cos(STAIR_ANGLE) * STAIR_R, cz = Math.sin(STAIR_ANGLE) * STAIR_R;
  const stair = [-1.2, 0, 1.2].map((d) => ({ x: cx + tx * d, z: cz + tz * d, r: 0.7 }));
  return [...stair, ...f.items.filter((it) => it.at).map((it) => ({ x: it.at![0], z: it.at![1], r: it.kind === 'maket' ? 2.0 : it.kind === 'pano' ? 0.8 : 0.75 }))];
}
