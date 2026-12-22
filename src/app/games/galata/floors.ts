/**
 * Kule içi katlar (-1 … 8). Plan, kullanıcının gönderdiği iç mekân fotoğraflarına göre (Google Street View, Nisan 2023).
 * Bu dosya tek kaynaktır: Blender betiği (scripts/blender/galata_katlar.py) buradan dökülen plandan katları modelleyip ışığını
 * hesaplar, oyuncunun yürüyebildiği alan ve incelenen eşyalar da buradan okunur. Plan değişirse katlar yeniden üretilmelidir.
 * Oda yarıçapı ve niş derinliği ölçülmedi; -1, 0 ve 6. katların fotoğrafı yoktu (düzenleri temsilîdir).
 * Görev yok: katlar gezilir, eşyalar E ile incelenir; kat, yürüyerek merdivenle (basamak.ts) ya da asansörle değiştirilir.
 */
import type { XZ } from './firstPerson';

/** Derece → radyan. 0 = +x (doğu), 90 = +z (güney), 180 = batı, -90 = kuzey (asansör) */
const D = Math.PI / 180;
export type ItemKind =
  | 'raf' | 'kilim' | 'aski' | 'blok' | 'sehpa' | 'manken' | 'gise' | 'turnike' | 'pano' | 'mermer' | 'kitabe' | 'amfora' | 'zincir' | 'harita'
  | 'dock' | 'videoduvar' | 'rasat' | 'totem' | 'izgara' | 'tv' | 'askifoto' | 'vitrin' | 'bank' | 'maket' | 'durbun' | 'sarmal' | 'kapi';

export interface FloorItem {
  id: string; kind: ItemKind; name: string; text?: string;
  /** Duvar boyunca açı (rad); r verilmezse duvar dibinde. Ortadaki eşyalarda at + dönüş (rot) kullanılır. */
  angle?: number; r?: number; at?: [number, number]; rot?: number;
  /** Tam eşleşen gövde: çarpışma yarıçapı (m). Yoksa eşya yürüyüşü engellemez (duvardaki pano gibi). */
  solid?: number;
  /** E ile incelenmez, yalnızca görünür */
  decor?: boolean;
  to?: 'meydan';
}
/** Duvardaki niş. uc: dış ucunda ne var. y0: tabanının zeminden yüksekliği (0 = içine yürünür) */
export interface Niche { a: number; w: number; uc: 'kemer' | 'yuvarlak' | 'kor' | 'duvarresmi' | 'kapi'; depth: number; top: number; y0: number }
/** Duvardan odaya çıkan, tavana kadar beyaz ayak (sergi panoları bunların yüzünde) */
export interface Slab { a: number; w: number; d: number }
export interface FloorDef { n: number; name: string; plaster: boolean; h: number; zemin: 'parke' | 'balik'; niches: Niche[]; slabs: Slab[]; items: FloorItem[] }

export const ROOM_R = 5.6;
export const ROOM_H = 3.5;
export const ELEVATOR_ANGLE = -Math.PI / 2;       // kuzey duvar
/** Asansör kütlesi: odaya doğru köşeli çıkan iki yüz (planda yarı genişlik, ortadaki ve yandaki derinlik) */
export const CORE = { half: 2.05, mid: 1.55, side: 1.0 };
export const ELEVATOR_REACH = 2.4;
export const ITEM_REACH = 2.7;
export const ITEM_LOOK = 0.55;
export const WALL_ITEM_R = ROOM_R - 0.55;
/** Siyah çelik merdiven: asansörün solunda duvara paralel. Her katta aynı yerdedir, üst üste biner (-1 → 7); basamaklar asansör yanından başlar */
export const STAIR_ANGLE = -143 * D;
export const STAIR_R = 4.45, STAIR_LEN = 3.3, STAIR_W = 1.0;
/** Tavandaki (ve üst katın zeminindeki) boşluk, merdivenin başından bu kadar sonra açılır: baş çarpmaz */
export const STAIR_HOLE = 1.25;
/** Döşeme kalınlığı */
export const SLAB = 0.2;
/** 7. kattan 8. kattaki salona çıkan sarmal merdiven: bir tam tur. a0: ilk basamağın açısı (eksenden), ağız: girilip çıkılan dilim */
export const SPIRAL = { a: 172 * D, r: 4.15, out: 1.05, hole: 1.14, a0: -8 * D, mouth: 0.8 };
/** 8. kat ile teras arasındaki kapılar (rad). Kule modelinin teras duvarında 16 kemer var, ortaları (k + ½)·22,5° (GLB'den okundu). İlki ana kapı. */
export const TERRACE_DOORS = [4.5, 6.5, 2.5, 0.5, -1.5].map((k) => (k * Math.PI) / 8);

const n = (deg: number, uc: Niche['uc'] = 'kemer', o: Partial<Niche> = {}): Niche => ({ a: deg * D, w: 1.75, uc, depth: 2.3, top: 2.55, y0: 0, ...o });
const s = (deg: number, w = 1.2, d = 0.5): Slab => ({ a: deg * D, w, d });
const win7 = (deg: number): Niche => n(deg, 'kemer', { w: 1.35, depth: 0.75, top: 2.75, y0: 0.42 });

const WP = { title: 'Wikipedia — Galata Tower', url: 'https://en.wikipedia.org/wiki/Galata_Tower' };
export const FLOOR_SOURCE = WP;
const TEMSILI = ' Bu katın fotoğrafı yok; düzen temsilîdir.';

export const FLOORS: FloorDef[] = [
  { n: -1, name: 'Müze mağazası (alt kat)', plaster: false, h: 3.3, zemin: 'parke', niches: [n(20, 'kor', { depth: 1.3 }), n(90, 'kor', { depth: 1.3 }), n(160, 'kor', { depth: 1.3 })], slabs: [], items: [
    { id: 'k-1-raf', kind: 'raf', angle: 55 * D, solid: 0.9, name: 'Hediyelik raflar', text: 'Kat panosunda -1. kat müze mağazası olarak geçer: raflarda seramikler, kitaplar ve kutular.' + TEMSILI },
    { id: 'k-1-kilim', kind: 'kilim', angle: 126 * D, solid: 0.85, name: 'Dokuma dolabı', text: 'Müze mağazalarında el dokuması kilim ve yazmalar satılır.' + TEMSILI },
    { id: 'k-1-raf2', kind: 'raf', angle: -18 * D, solid: 0.9, decor: true, name: 'Raf' },
    { id: 'k-1-blok', kind: 'blok', at: [0.6, 1.1], rot: 0.5, solid: 0.95, name: 'Taş sergi bloğu', text: 'Üstüne dokuma serilmiş mermer blok.' + TEMSILI },
    { id: 'k-1-sehpa', kind: 'sehpa', at: [-2.0, 1.4], rot: -0.6, solid: 0.7, decor: true, name: 'Sehpa' },
  ] },
  { n: 0, name: 'Giriş', plaster: false, h: 3.5, zemin: 'parke', niches: [n(90, 'kapi', { w: 2.2, top: 3.3, depth: 2.62 }), n(25, 'kor', { depth: 1.2 }), n(155, 'kor', { depth: 1.2 })], slabs: [s(60), s(122)], items: [
    { id: 'k0-gise', kind: 'gise', at: [3.1, -0.4], rot: -Math.PI / 2, solid: 0.95, name: 'Bilet kontrolü', text: 'Kuleye yandaki taş merdivenle çıkılıp kapıdan girilir; kapının üstünde mermer kitabe vardır. Giriş holünün içi fotoğraflanmadı, bu düzen temsilîdir.' },
    { id: 'k0-turnike', kind: 'turnike', at: [0, 1.6], solid: 0, decor: true, name: 'Turnike' },
    { id: 'k0-pano', kind: 'pano', angle: 122 * D, name: 'Galata Kulesi', text: 'Kule 1348’de Cenevizliler tarafından "Christea Turris" (İsa Kulesi) adıyla, Galata surlarının en yüksek noktası olarak yapıldı. Bugün Kültür ve Turizm Bakanlığı’na bağlı bir müzedir.' },
    { id: 'k0-kitabe', kind: 'mermer', angle: 60 * D, name: 'Kitabe', text: 'Kulenin giriş kapısının üstünde, Osmanlı dönemindeki onarımı anlatan mermer bir kitabe bulunur. Buradaki levha temsilîdir, metni okunmaz.' },
    { id: 'k0-cikis', kind: 'kapi', angle: Math.PI / 2, decor: true, name: 'Meydana çık', to: 'meydan' },
  ] },
  { n: 1, name: 'Müze mağazası', plaster: false, h: 3.4, zemin: 'parke', niches: [n(-28, 'kemer', { w: 1.35, y0: 1.15, top: 2.65, depth: 1.8 }), n(42), n(98), n(186, 'kor', { depth: 1.1, w: 1.5, top: 2.2 })], slabs: [], items: [
    { id: 'k1-kilim', kind: 'kilim', angle: 152 * D, solid: 0.85, name: 'Kilim dolabı', text: 'Ahşap dolapta asılı kilim ve heybeler: Anadolu dokumalarından örnekler.' },
    { id: 'k1-aski', kind: 'aski', at: [0.15, -1.75], rot: 0, solid: 0.45, name: 'İstanbul tişörtleri', text: 'Asansörlerin önündeki askıda kırmızı "İstanbul" tişörtleri asılıdır.' },
    { id: 'k1-raf', kind: 'raf', angle: 5 * D, solid: 0.95, name: 'Seramik rafları', text: 'Ahşap ve çelik raflarda seramik tabaklar, kitaplar ve kutular sergilenir.' },
    { id: 'k1-blok', kind: 'blok', at: [2.05, 0.75], rot: 0.55, solid: 0.95, name: 'Taş sergi bloğu', text: 'Mermer bir bloğun üstüne yeşil bir dokuma serilmiştir.' },
    { id: 'k1-sehpa', kind: 'sehpa', at: [-1.75, 0.1], rot: 0.5, solid: 0.7, decor: true, name: 'Sehpa' },
    { id: 'k1-manken', kind: 'manken', at: [2.35, -2.95], rot: -0.4, solid: 0.35, decor: true, name: 'Manken' },
  ] },
  { n: 2, name: 'Simülasyon alanı', plaster: false, h: 3.5, zemin: 'parke', niches: [n(-30), n(24), n(136)], slabs: [], items: [
    { id: 'k2-ekran', kind: 'videoduvar', angle: 80 * D, r: 4.55, name: 'Hezârfen Ahmed Çelebi', text: 'Evliya Çelebi’ye göre Hezârfen Ahmed Çelebi 17. yüzyılda kartal kanadına benzer kanatlarla Galata Kulesi’nden atlayıp Üsküdar’a süzüldü. Olayı başka bir kaynak doğrulamaz; bir efsane olarak anlatılır. Video duvarında canlandırması oynar.' },
    { id: 'k2-rasat', kind: 'rasat', angle: 172.5 * D, name: 'Rasathane dönemi', text: '16. yüzyılda Takiyüddin, III. Murad döneminde İstanbul’da bir rasathane kurdu. Kavisli masada usturlap, rubu tahtası ve sekstant, arkasında rasathaneyi gösteren temsilî bir minyatür yer alır. Kulenin bu dönemde gözlem için kullanıldığı iddia edilir; kesin değildir.' },
  ] },
  { n: 3, name: 'Süreli sergi alanı', plaster: false, h: 3.5, zemin: 'parke', niches: [n(-32, 'kor', { depth: 1.4 }), n(68), n(118)], slabs: [], items: [
    { id: 'k3-totem', kind: 'totem', at: [0, 0.75], rot: Math.PI, solid: 1.0, name: 'Geçmişten Günümüze Galata Kulesi', text: 'İstanbul Kitaplığı arşivinden seçilen gravür ve fotoğraflarla kulenin değişimi: Ceneviz dönemindeki külah, Osmanlı döneminde yangın gözetleme kulesi ve 1960’lardaki onarım.' },
    { id: 'k3-gravur', kind: 'izgara', angle: 175 * D, name: 'Gravürler', text: 'Tel ızgaraya asılı gravürler Galata’yı yabancı gezginlerin gözünden gösterir. Aralarında Eugène Flandin’in 1853 tarihli "Rue de Galata" resmi var; öteki çerçeveler temsilîdir.' },
    { id: 'k3-tv', kind: 'tv', angle: 145 * D, decor: true, name: 'Tanıtım ekranı' },
    { id: 'k3-foto', kind: 'askifoto', angle: 14 * D, name: 'Eski görüntüler', text: 'Tavandan tellerle asılı büyük siyah-beyaz görüntüler kuleyi ve çevresini gösterir. (Görüntüler temsilîdir.)' },
  ] },
  { n: 4, name: 'Galata ve surları', plaster: false, h: 3.5, zemin: 'parke', niches: [n(-34), n(90, 'duvarresmi', { w: 1.6, top: 2.2 }), n(172, 'kemer', { depth: 2.5 })], slabs: [s(66, 1.35), s(114, 1.35), s(150, 1.35), s(187, 0.95), s(28, 1.9)], items: [
    { id: 'k4-kitabe', kind: 'kitabe', angle: 150 * D, name: 'Ceneviz kitabeleri', text: 'Galata surlarından gelen mermer kitabeler: üstlerinde Ceneviz kalkanları, Ceneviz podestàlarının armaları ve Latince yazıtlar var. (Kabartmalar temsilîdir.)' },
    { id: 'k4-kitabe2', kind: 'kitabe', angle: 187 * D, decor: true, name: 'Kitabe' },
    { id: 'k4-amfora', kind: 'amfora', angle: 172 * D, r: 5.75, solid: 0.6, name: 'Amforalar', text: 'Tuğla tonozlu nişte, siyah çelik bir çerçeveye asılı beş amfora. Amforalar zeytinyağı ve şarap taşımada kullanılırdı.' },
    { id: 'k4-zincir', kind: 'zincir', angle: Math.PI / 2, r: 4.3, name: 'Haliç zinciri', text: 'Bizans, Haliç’in ağzını dev bir zincirle kapatırdı. 1453’te Fatih Sultan Mehmet gemileri karadan yürüterek zinciri aştı. Sergide zincirden bir parça bulunur.' },
    { id: 'k4-harita', kind: 'harita', angle: 66 * D, decor: true, name: 'Haliç haritası' },
    { id: 'k4-metin', kind: 'pano', angle: 114 * D, decor: true, name: 'Haliç Zinciri', text: 'Haliç’in girişi, Bizans döneminde Galata ile karşı kıyı arasına gerilen bir zincirle kapatılırdı. 1453 kuşatmasında Osmanlı gemileri karadan yürütülerek Haliç’e indirildi.' },
    { id: 'k4-dock', kind: 'dock', angle: -8 * D, solid: 0.75, name: 'Docks et Ateliers kitabesi', text: '"Docks et Ateliers du Haut Bosphore, 20 Décembre 1912" yazan mermer kitabe: Boğaz’daki bir tersane ve atölye şirketinin kuruluşunu anar.' },
    { id: 'k4-pano', kind: 'pano', angle: 28 * D, name: 'Galata ve Ceneviz dönemi', text: 'Galata, 1267’den 1453’e kadar Ceneviz kolonisiydi. Cenevizliler bölgeyi surlarla çevirdi; kule bu surların en yüksek noktasıydı.' },
  ] },
  { n: 5, name: 'İstanbul ve Galata', plaster: false, h: 3.5, zemin: 'parke', niches: [n(-32), n(12, 'yuvarlak'), n(56), n(100, 'yuvarlak'), n(144), n(190, 'yuvarlak')], slabs: [s(-10, 0.95, 0.75), s(34, 0.95, 0.75), s(78, 0.95, 0.75), s(122, 0.95, 0.75), s(167, 0.95, 0.75)], items: [
    { id: 'k5-vitrin1', kind: 'vitrin', angle: 122 * D, r: 4.4, solid: 0.55, name: 'Sırlı kâse ve tabaklar', text: 'Sırlı seramik kâse ve tabaklar; ortadaki yeşil-kahve kazıma bezeli kâse, Bizans döneminin sgrafitto tekniğini gösterir. (Parçalar temsilîdir.)' },
    { id: 'k5-vitrin2', kind: 'vitrin', angle: 78 * D, r: 4.4, solid: 0.55, name: 'Bizans ve Ceneviz kapları', text: 'Küçük amfora, testi, yağ kandilleri ve sikkeler: liman kentinin günlük hayatından izler. (Parçalar temsilîdir.)' },
    { id: 'k5-vitrin3', kind: 'vitrin', angle: 34 * D, r: 4.4, solid: 0.55, name: 'Osmanlı dönemi', text: 'Çiçek bezeli tabak, ibrik, kahve fincanları ve pişmiş toprak lüleler (çubuk ağızları). Galata’nın yanı başındaki Tophane, lüle yapımıyla ünlüydü. (Parçalar temsilîdir.)' },
    { id: 'k5-vitrin4', kind: 'vitrin', angle: -10 * D, r: 4.4, solid: 0.55, name: 'Cam ve çini parçaları', text: 'Cam şişe ve bardaklar, kırık duvar çinileri ve bir şamdan. (Parçalar temsilîdir.)' },
    { id: 'k5-bank', kind: 'bank', angle: 205 * D, r: 3.35, rot: 0, solid: 0.75, decor: true, name: 'Bank' },
  ] },
  { n: 6, name: 'Geçiş alanı', plaster: true, h: 3.3, zemin: 'parke', niches: [n(-30, 'kemer', { depth: 1.4 }), n(15, 'kemer', { depth: 1.4 }), n(60, 'kemer', { depth: 1.4 }), n(120, 'kemer', { depth: 1.4 }), n(165, 'kemer', { depth: 1.4 })], slabs: [s(90, 1.7, 0.4)], items: [
    { id: 'k6-pano', kind: 'pano', angle: 90 * D, name: 'Yangın kulesi', text: 'Osmanlı döneminde kule, İstanbul’da yangın gözetleme kulesi olarak kullanıldı; 1794 ve 1831 yangınlarında hasar gördü.' + TEMSILI },
    { id: 'k6-bank', kind: 'bank', at: [2.3, 1.9], rot: -0.75, solid: 0.75, decor: true, name: 'Bank' },
    { id: 'k6-bank2', kind: 'bank', at: [-2.3, 1.9], rot: 0.75, solid: 0.75, decor: true, name: 'Bank' },
  ] },
  { n: 7, name: 'İstanbul maketi', plaster: true, h: 4.4, zemin: 'balik', niches: [-47, -22, 3, 28, 53, 78, 103, 128, 153, 178].map(win7), slabs: [], items: [
    { id: 'k7-maket', kind: 'maket', at: [0.55, 0.75], solid: 2.0, name: 'İstanbul maketi', text: 'Pleksiglas perdeyle çevrili büyük yuvarlak maket, tarihi yarımadayı, Haliç’i ve Galata’yı gösterir. Çevresindeki dokunmatik ekranlarla yapılar seçilip tanıtılır.' },
    { id: 'k7-sarmal', kind: 'sarmal', angle: SPIRAL.a, r: SPIRAL.r, decor: true, name: 'Sarmal merdiven' },
    { id: 'k7-durbun1', kind: 'durbun', angle: 28 * D, r: 4.95, solid: 0.25, decor: true, name: 'Dürbün' },
    { id: 'k7-durbun2', kind: 'durbun', angle: 78 * D, r: 4.95, solid: 0.25, decor: true, name: 'Dürbün' },
    { id: 'k7-durbun3', kind: 'durbun', angle: 128 * D, r: 4.95, solid: 0.25, decor: true, name: 'Dürbün' },
    { id: 'k7-bank1', kind: 'bank', angle: 53 * D, r: 4.35, solid: 0.7, decor: true, name: 'Bank' },
    { id: 'k7-bank2', kind: 'bank', angle: 103 * D, r: 4.3, solid: 0.7, decor: true, name: 'Bank' },
  ] },
  // 8. kat terasla aynı sahnede durur (TerraceHall, hall.ts); kemerleri kule modeline göre dizilir
  { n: 8, name: 'Seyir terası salonu', plaster: true, h: 3.45, zemin: 'balik', niches: [], slabs: [], items: [
    { id: 'k8-sarmal', kind: 'sarmal', angle: SPIRAL.a, r: SPIRAL.r, decor: true, name: 'Sarmal merdiven' },
    ...[33.75, 78.75, 123.75, 213.75].map((deg, i): FloorItem => ({ id: `k8-bank${i}`, kind: 'bank', angle: deg * D, r: 4.55, solid: 0.75, decor: true, name: 'Bank' })),
  ] },
];

export const floorDef = (k: number) => FLOORS.find((f) => f.n === k) ?? FLOORS[1];
/** Asansörün bakılan noktası (iki kapının arası) */
export const ELEVATOR_POS: XZ = [Math.cos(ELEVATOR_ANGLE) * (ROOM_R - CORE.mid), Math.sin(ELEVATOR_ANGLE) * (ROOM_R - CORE.mid)];
/** Eşyanın zemindeki konumu (bakılan nokta) */
export function itemPos(it: FloorItem): XZ {
  if (it.at) return it.at;
  const a = it.angle ?? 0, r = it.r ?? (it.kind === 'kapi' ? ROOM_R - 0.3 : WALL_ITEM_R);
  return [Math.cos(a) * r, Math.sin(a) * r];
}
/** Kendi ekseninde dönük dikdörtgen engel: a açısında, r..∞ arasında duvardan çıkan kütle (yarı genişlik hw) */
interface Block { a: number; r: number; hw: number }
export const PAD = 0.32;   // oyuncunun gövde payı
/** Kattaki engeller: ortadaki eşyalar (çember), beyaz ayaklar (duvardan çıkan blok) */
export function obstacles(f: FloorDef): { circles: { x: number; z: number; r: number }[]; blocks: Block[] } {
  const circles = f.items.filter((it) => it.solid).map((it) => { const [x, z] = itemPos(it); return { x, z, r: it.solid! + PAD }; });
  return { circles, blocks: f.slabs.map((b) => ({ a: b.a, r: ROOM_R - b.d - PAD, hw: b.w / 2 + PAD })) };
}
export function pushCircles([x, z]: XZ, circles: { x: number; z: number; r: number }[]): XZ {
  for (const c of circles) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d < c.r) { const k = d < 1e-6 ? 1 : c.r / d; x = c.x + (d < 1e-6 ? c.r : dx * k); z = c.z + dz * k; } }
  return [x, z];
}
/** Asansör kütlesi: kuzey duvardan çıkan, ortası sivri iki yüz (R: odanın yarıçapı) */
export function pushCore([x, z]: XZ, R: number): XZ {
  if (z < 0 && Math.abs(x) < CORE.half + PAD) z = Math.max(z, -(R - CORE.side - (CORE.mid - CORE.side) * Math.max(0, 1 - Math.abs(x) / CORE.half)) + PAD);
  return [x, z];
}
/** Merdiven ekseni: s = başından (asansör yanı) sonuna, t = duvardan odaya doğru */
const ST = { tx: -Math.sin(STAIR_ANGLE), tz: Math.cos(STAIR_ANGLE), cx: Math.cos(STAIR_ANGLE) * STAIR_R, cz: Math.sin(STAIR_ANGLE) * STAIR_R };
export const toStair = ([x, z]: XZ) => { const dx = x - ST.cx, dz = z - ST.cz; return { s: STAIR_LEN / 2 - (dx * ST.tx + dz * ST.tz), t: dz * ST.tx - dx * ST.tz }; };
export const fromStair = (s: number, t: number): XZ => { const k = STAIR_LEN / 2 - s; return [ST.cx + ST.tx * k - ST.tz * t, ST.cz + ST.tz * k + ST.tx * t]; };
export const hasUp = (k: number) => k >= -1 && k <= 6, hasDown = (k: number) => k >= 0 && k <= 7;
/** Merdivenin iki ucunda korkuluksuz, basamağa adım atılan pay (m) */
export const STEP_IN = 0.3;
/** Merdivenin ve zemin boşluğunun korkuluğu: dar uçlardan girilir, yandan girilmez */
function pushStair(n: number, p: XZ): XZ {
  if (n > 7) return p;
  const { s, t } = toStair(p), s0 = hasUp(n) ? STEP_IN : STAIR_HOLE - PAD, s1 = hasDown(n) ? STAIR_LEN - STEP_IN : STAIR_LEN + PAD, T = STAIR_W / 2 + 0.08 + PAD;
  if (s <= s0 || s >= s1 || t >= T) return p;
  const a = s - s0, b = s1 - s, c = T - t;
  return c <= a && c <= b ? fromStair(s, T) : a < b ? fromStair(s0, t) : fromStair(s1, t);
}
export const spiralPos: XZ = [Math.cos(SPIRAL.a) * SPIRAL.r, Math.sin(SPIRAL.a) * SPIRAL.r];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Sarmal merdivenin çevresi: yalnızca ağızdan yaklaşılır (7. katta ilk, 8. katta son basamakların önü) */
export function pushSpiral(top: boolean, [x, z]: XZ): XZ {
  const dx = x - spiralPos[0], dz = z - spiralPos[1], d = Math.hypot(dx, dz), R = SPIRAL.out + 0.05 + PAD; if (d >= R || d < 1e-6) return [x, z];
  const mid = SPIRAL.a0 + (top ? -1 : 1) * SPIRAL.mouth / 2, half = SPIRAL.mouth / 2 - 0.12, a = Math.atan2(dz, dx), off = wrap(a - mid);
  if (Math.abs(off) <= half) return [x, z];
  if (Math.abs(off) < half + 0.35) { const b = mid + Math.sign(off) * half; return [spiralPos[0] + Math.cos(b) * d, spiralPos[1] + Math.sin(b) * d]; }
  return [spiralPos[0] + (dx / d) * R, spiralPos[1] + (dz / d) * R];
}
const NICHE_HALF = (nc: Niche) => nc.w / 2 - 0.38;
/** Konumu kattaki yürünebilir alana sıkıştırır: oda dairesi + içine yürünen nişler − asansör kütlesi, ayaklar, eşyalar */
export function clampFloor(f: FloorDef, [x, z]: XZ): XZ {
  const o = obstacles(f);
  [x, z] = pushCircles([x, z], o.circles);
  for (const b of o.blocks) {
    const c = Math.cos(b.a), s2 = Math.sin(b.a), al = x * c + z * s2; let lt = -x * s2 + z * c;
    if (al <= b.r || Math.abs(lt) >= b.hw) continue;
    let al2 = al; if (al - b.r < b.hw - Math.abs(lt)) al2 = b.r; else lt = Math.sign(lt || 1) * b.hw;   // en kısa yoldan dışarı
    x = al2 * c - lt * s2; z = al2 * s2 + lt * c;
  }
  [x, z] = pushStair(f.n, [x, z]); if (f.n === 7) [x, z] = pushSpiral(false, [x, z]);
  [x, z] = pushCore([x, z], ROOM_R);
  const lim = ROOM_R - 0.35, r = Math.hypot(x, z);
  if (r <= lim) return [x, z];
  for (const nc of f.niches) {
    if (nc.y0 > 0.1) continue;
    const c = Math.cos(nc.a), s2 = Math.sin(nc.a), al = x * c + z * s2, lt = -x * s2 + z * c, half = NICHE_HALF(nc);
    if (al <= 0 || Math.abs(lt) > half + 0.12) continue;
    const l = Math.max(-half, Math.min(half, lt)), a2 = Math.min(al, ROOM_R + nc.depth + (nc.uc === 'kapi' ? 0.6 : -0.75));   // kapıdan dışarı çıkılır
    return [a2 * c - l * s2, a2 * s2 + l * c];
  }
  return [(x * lim) / r, (z * lim) / r];
}
