/**
 * Anıtkabir iç mekânları — Şeref Holü (v2) ve Atatürk ve Kurtuluş Savaşı Müzesi. Saf veri (three.js'siz, test edilir).
 *
 * Kaynaklardan alınanlar (ayrıntı ve bağlantılar: docs/ANITKABIR-IC.md):
 *  - Şeref Holü'nün iki yanında dikdörtgen planlı, mermer zeminli, DOKUZAR ÇAPRAZ TONOZLA örtülü galeriler vardır.
 *  - Girişte eşiklerin ardından siyah mermerle çevrili enine kırmızı mermer dikdörtgenler ÜÇ GİRİŞİ işaretler. Kalın giriş duvarından
 *    üç derin geçit geçer (ortada büyük, iki yanda dar); dış uçlarında bronz kafes kapılar vardır, cam yoktur. Gençliğe Hitabe ve Onuncu Yıl
 *    Nutku yan geçitlerin dış duvarlarına yazılıdır (kullanıcının paylaştığı fotoğrafa göre; ölçüler temsilî).
 *  - Zemin kırmızı ağırlıklı, Türk halı/kilim motifli (koç boynuzu, "yaba") mermer döşemedir.
 *  - Yan duvarlar kaplan postu (beyaz) ve yeşil mermerle kaplıdır; tavan 27 kirişli, 16. yüzyıl motifli mozaiktir.
 *  - Yan duvarlarda altışar, toplam 12 bronz meşale vardır.
 *  - Girişin tam karşısında, büyük pencerenin bulunduğu nişte tek parça (40 t) kırmızı mermer sembolik lahit durur; niş beyaz Afyon
 *    mermeriyle kaplıdır, pencere Ankara Kalesi'ne bakar.
 *  - Müze Şeref Holü'nün altındadır, girişi Misak-ı Millî Kulesi'ndendir. 1. bölüm Atatürk'ün kişisel eşyaları; 2. bölüm üç panorama
 *    (Çanakkale 6×40 m, Sakarya 7×30 m, Büyük Taarruz 7×30 m); 3. bölüm panoramaları çevreleyen koridordaki 18 tonozda Millî Mücadele
 *    ve inkılaplar; 4. bölüm Atatürk'ün kitapları.
 * YAKLAŞIK olanlar: hol içi ölçüler yayımlanmamıştır; galeri/hol genişlikleri, niş ölçüsü ve müze plan düzeni dış ölçülerden (57,35 × 41,65 m,
 * 44 sütun) türetilmiş temsilî değerlerdir. Panorama resimleri gerçek panoramanın fotoğraflarından (Commons, CC BY-SA 2.0) birleştirilir; maketler temsilîdir; sergi nesneleri temsilîdir.
 */
import { INONU, MAUSOLEUM, PODIUM_H, buildings, towers, walkColliders, type Rect, type V3 } from './layout';

const LEN = MAUSOLEUM.len, WID = MAUSOLEUM.wid;
const FRONT_X = MAUSOLEUM.x - LEN / 2, BACK_X = MAUSOLEUM.x + LEN / 2;
/** Sütun merkezlerinin yan hattı */
export const COL_Z = WID / 2 - 1;

/* ===================== Şeref Holü ===================== */
export const HALL = {
  /** ön duvarın dış yüzü (önünde 3 m derin revak); duvar 3,2 m kalın, içinden üç derin geçit geçer */
  front: FRONT_X + 3,
  x0: FRONT_X + 5 + 1.2,
  /** arka duvar arka sütun hattında; iç yüz */
  x1: BACK_X - 1 - 0.6,
  /** yan duvar (sütun araları pencereli) iç yüzü */
  halfW: COL_Z - 0.3,
  /** orta hol yarı genişliği ve paye sırası */
  nave: 8, pierZ: 8.6, pier: 1.2, bays: 9,
  floorY: PODIUM_H, ceilY: PODIUM_H + 14.2, galleryY: PODIUM_H + 7, vaultRise: 2.4,
  wall: 1.2,
  /** ortadaki büyük geçit ve iki yanındaki dar geçitler (fotoğrafa göre; ölçüler temsilî). Yazılar yan geçitlerin dış duvarındadır. */
  door: { w: 5.4, h: 11.5 }, sideDoor: { w: 2.6, h: 9, z: 6.4 },
  /** fotoğraf 2: arka duvarda beyaz çerçeveli derin niş, içinde kemerli kafesli pencere */
  niche: { depth: 2, halfW: 2.45, h: 13 },
  window: { halfW: 1.5, y0: 1.0, y1: 11.8 },
  /** fotoğraf 2: yan duvarlarda yerden az yukarıda başlayan, içi gün ışığıyla aydınlık oyuk pencereler */
  sideNiche: { w: 3.0, y0: 0.3, h: 3.0, depth: 0.9 },
  beams: 27,
} as const;
/** fotoğraf 2: lahit holün ekseninde düz durur (uzun kenarı hol boyunca); girişten dar yüzü görünür */
export const SARCOPHAGUS: V3 = [HALL.x1 - 1.95, PODIUM_H, 0];
/** lahdin oturduğu geniş beyaz kaide: arka duvardan `len` m öne taşar, yanları ve önü pahlı */
export const SARC_PLINTH = { len: 8, halfW: 4.4, h: 0.9 };
/** kaidenin üstünde lahdi taşıyan dar, yüksek beyaz sehpa (fotoğraf 2: "stand") */
export const SARC_STAND = { len: 5.0, halfW: 2.4, h: 0.9 };
/** kırmızı mermer sembolik lahit (uzunluk × yükseklik × en, m; gerçek ölçü doğrulanmadı, fotoğraftan oranlandı) */
export const SARC_SIZE: V3 = [3.4, 1.5, 2.2];
/** lahdin üst yüzünün yüksekliği */
export const SARC_TOP = HALL.floorY + SARC_PLINTH.h + SARC_STAND.h + SARC_SIZE[1];
/** Paye sıraları: her yanda 10 paye, aralarında 9 galeri bölmesi (çapraz tonoz) */
export const pierXs = () => Array.from({ length: HALL.bays + 1 }, (_, i) => HALL.x0 + (i * (HALL.x1 - HALL.x0)) / HALL.bays);
/** 12 meşale: payelerin ortaya bakan yüzünde, her yanda 6 */
export const torchPositions = (): V3[] => { const xs = pierXs().slice(2, 8), out: V3[] = []; for (const x of xs) for (const s of [-1, 1]) out.push([x, HALL.floorY + 3.4, s * (HALL.pierZ - HALL.pier / 2 - 0.15)]); return out; };

/** Hol duvar çarpışmaları (dikdörtgenler) */
export function hallColliders(): Rect[] {
  const out: Rect[] = [], { front, x0, x1, halfW, pierZ, pier, door, niche } = HALL, hz = COL_Z;
  // ön duvar: ortada büyük geçit, iki yanında dar geçitler
  const { sideDoor: sd } = HALL, dz = [[-hz, -sd.z - sd.w / 2], [-sd.z + sd.w / 2, -door.w / 2], [door.w / 2, sd.z - sd.w / 2], [sd.z + sd.w / 2, hz]];
  for (const [a, b] of dz) out.push([front, a, x0, b]);
  for (const s of [-1, 1]) out.push([front, s > 0 ? halfW : -hz - 0.3, x1 + 1.2, s > 0 ? hz + 0.3 : -halfW]);   // yan pencere duvarları
  out.push([x1, -hz, x1 + 1.2, hz]);                                                                       // arka duvar
  // fotoğraf 2: tek nefli hol; yan duvarlar paye hattında dolu (alçak ışıklı pencere nişleri duvar yüzünde)
  for (const s of [-1, 1]) out.push([x0, s * pierZ - pier / 2, x1, s * pierZ + pier / 2]);
  for (const s of [-1, 1]) out.push([x1 - niche.depth, s > 0 ? niche.halfW : -pierZ, x1, s > 0 ? pierZ : -niche.halfW]);  // niş yanındaki arka duvar
  out.push([x1 - SARC_PLINTH.len, -SARC_PLINTH.halfW, x1, SARC_PLINTH.halfW]);                                // lahit ve kaidesi
  return out;
}

/* ---------- Görev: bayrağı al, Atatürk'ün sembolik lahdine ört ---------- */
export type Quest = 'start' | 'carrying' | 'done';
/** Bayrak sehpası: holün girişinde, sol yanda (orta holde, lahde giden yolun dışında) */
export const FLAG_STAND: V3 = [HALL.x0 + 7, HALL.floorY, -5.2];
export const QUEST_REACH = { pick: 2.4, drape: 8.6 };
/** Görev adımına göre yakındaki etkileşim (saf; test edilir) */
export function questInteract(q: Quest, x: number, z: number): { id: 'quest:pick' | 'quest:drape'; label: string } | null {
  if (q === 'start' && Math.hypot(x - FLAG_STAND[0], z - FLAG_STAND[2]) < QUEST_REACH.pick) return { id: 'quest:pick', label: 'Bayrağı al' };
  if (q === 'carrying' && Math.hypot(x - SARCOPHAGUS[0], z) < QUEST_REACH.drape) return { id: 'quest:drape', label: 'Bayrağı lahdin üzerine ört' };
  return null;
}

/** Dış alanın bütün çarpışmaları: meydan, kuleler, sütunlar + hol */
export const allColliders = (): Rect[] => [...walkColliders(), ...hallColliders()];

/* ===================== Müze ===================== */
export type Level = 'out' | 'muze1' | 'muze2';
/** 1. bölüm: Misak-ı Millî Kulesi'nin yanındaki galerili yapının içi */
const B1 = buildings().find((b) => b.name === 'yakin-sag')!;
export const MUSE1 = { x0: B1.pos[0] - B1.size[0] / 2 + 0.6, x1: B1.pos[0] + B1.size[0] / 2 - 0.6, z0: B1.pos[2] - B1.size[2] / 2 + 0.6, z1: B1.pos[2] + B1.size[2] / 2 - 0.6, y: 0, h: 7.2 };
/** 2.–4. bölüm: Şeref Holü'nün altında, kaide (72 × 52 m) içinde; zemin meydanın 0,9 m altında */
const P = MAUSOLEUM.podium;
export const MUSE2 = { x0: P.x0 + 1, x1: P.x1 - 1, z0: -P.halfW + 1, z1: P.halfW - 1, y: -0.9, h: 7.2, ring: 5 };
/** İç bölüm (panoramalar ve kitaplık): halka koridorun içi */
export const INNER = { x0: MUSE2.x0 + MUSE2.ring, x1: MUSE2.x1 - MUSE2.ring, z0: MUSE2.z0 + MUSE2.ring, z1: MUSE2.z1 - MUSE2.ring };

export interface Panorama { id: string; title: string; w: number; h: number; c: [number, number]; r: number; theta: number; text: string }
/** Panorama koridoru: girişten kitaplığa düz uzanır (z = ±CORR duvar eksenleri); odaların kapıları koridora açılır */
export const CORR = 3, PANO_WALL_T = 0.4;
/** oda kapısı (m) ve resmin önündeki maket şeridinin derinliği */
export const PANO_DOOR = { w: 4.4, h: 3.9 }, PANO_MAKET = 3.4;
/**
 * Üç panorama, üç yarım daire oda; koridor boyunca tarih sırasıyla sol–sağ–sol dizilir. Düz duvarda kapı, karşısında duvardan duvara
 * 180° resim: yay uzunluğu = resmin gerçek genişliği. c odanın düz duvarının ortası, theta kapıdan resme bakış yönüdür.
 */
export const PANORAMAS: Panorama[] = (() => {
  const mk = (id: string, title: string, w: number, h: number, x: number, r: number, side: 1 | -1, text: string): Panorama => ({ id, title, w, h, c: [INNER.x0 + x, side * CORR], r, theta: side > 0 ? 0 : Math.PI, text });
  return [
    mk('canakkale', 'Çanakkale Kara ve Deniz Muharebeleri', 40, 6, 13.4, 12.8, -1,
      'Panoramanın ölçüsü 6 × 40 m’dir. 1915 Çanakkale Muharebeleri’nin kara ve deniz cephelerini anlatır. Önündeki maket alanı resmi üç boyutlu gösterir. (Sahnedeki resim, gerçek panoramanın fotoğraflarından birleştirildi; maket temsilîdir.)'),
    mk('sakarya', 'Sakarya Meydan Muharebesi', 30, 7, 25, 9.6, 1,
      'Panoramanın ölçüsü 7 × 30 m’dir. 1921 Sakarya Meydan Muharebesi’ni anlatır. (Sahnedeki resim, gerçek panoramanın fotoğraflarından birleştirildi; maket temsilîdir.)'),
    mk('taarruz', 'Büyük Taarruz ve Başkomutan Meydan Muharebesi', 30, 7, 36.8, 9.6, -1,
      'Panoramanın ölçüsü 7 × 30 m’dir. 1922 Büyük Taarruz ve Başkomutan Meydan Muharebesi’ni anlatır. (Sahnedeki resim, gerçek panoramanın fotoğraflarından birleştirildi; maket temsilîdir.)'),
  ];
})();
/** Panoramanın yay açısı (rad): yay uzunluğu / yarıçap */
export const arcOf = (p: Panorama) => p.w / p.r;
/** 4. bölüm: kitaplık odası (iç bölümün arka ucunda) */
export const LIBRARY = { x0: INNER.x1 - 11, x1: INNER.x1, z0: -12, z1: 12 };
/** 18 tonoz: halka koridorun bölmeleri (ön 4, arka 4, yanlar 5'er) */
export interface Vault { i: number; c: [number, number]; w: number; d: number; wallSide: '-x' | '+x' | '-z' | '+z'; title: string; text: string }
// başlıklar ve sıra: Anıtkabir resmî sitesindeki galeri başlıkları (https://www.anitkabir.tsk.tr/03_muzeler/tonozlu_galeriler.html); metinler bizim özetimiz
const VAULT_TITLES = [
  'Kurtuluş Savaşı’na katılan birlikler ve komutanlar',
  'Mondros, vatanın işgali',
  'Kuvayımilliye',
  'Kongreler',
  'TBMM’nin açılışı, iç isyanlar',
  'Çukurova, Antep, Maraş, Urfa ve Trakya’da Millî Mücadele',
  'Kurtuluş Savaşı’nda donanmamız',
  'Kurtuluş yıllarında ve Atatürk döneminde Türk Hava Kuvvetleri',
  'Zaferler, Mudanya, Lozan ve siyasal devrimler',
  'Eğitim, dil ve tarih alanında reformlar',
  'Hukuk, kadın hakları ve soyadı devrimleri',
  'Sosyal hayatın düzenlenmesi',
  'Güzel sanatlar, basın ve halkevleri',
  'Millî güvenlik',
  'Tarım, ormancılık, sanayi ve ticaret',
  'Maliye, sağlık, spor ve turizm',
  'Bayındırlık ve ulaştırma',
  'İç ve dış siyasi olaylar',
];
const VAULT_TEXTS = [
  'Millî Mücadele’yi TBMM ordusu yürüttü: Başkomutan Mustafa Kemal, Genelkurmay Başkanı Fevzi (Çakmak), Batı Cephesi Komutanı İsmet (İnönü) ve Doğu Cephesi Komutanı Kâzım (Karabekir) paşalar. Koridorda asker ve sivil yirmi kahramanın büstü de vardır.',
  '30 Ekim 1918’de imzalanan Mondros Ateşkesi’nin ardından İtilaf devletleri Anadolu’nun birçok yerini, 16 Mart 1920’de de İstanbul’u resmen işgal etti.',
  'İşgallere karşı halkın kurduğu silahlı direniş birliklerine Kuvayımilliye denir. Mustafa Kemal 19 Mayıs 1919’da Samsun’a çıkıp dağınık direnişi tek çatı altında toplamaya başladı; birliklerin yerini sonra düzenli ordu aldı.',
  '22 Haziran 1919 tarihli Amasya Genelgesi “Milletin istiklalini yine milletin azim ve kararı kurtaracaktır” dedi. Erzurum (23 Temmuz–7 Ağustos 1919) ve Sivas (4–11 Eylül 1919) kongrelerinde vatanın bölünmezliği ile manda ve himayenin reddi kararlaştırıldı.',
  'Türkiye Büyük Millet Meclisi 23 Nisan 1920’de Ankara’da açıldı; Mustafa Kemal meclis başkanlığına seçildi. Meclis bir yandan işgalle, bir yandan da Anadolu’da çıkan iç isyanlarla uğraştı.',
  'Maraş 12 Şubat 1920’de, Urfa 11 Nisan 1920’de Fransız işgalinden kurtuldu; Antep aylarca süren kuşatmaya 1921 başına kadar direndi. Fransa ile savaş 20 Ekim 1921’de Ankara Antlaşması’yla bitti.',
  'Küçük gemiler, takalar ve kayıklar silah ve cephaneyi Karadeniz’den İnebolu’ya taşıdı; yük oradan kağnılarla cepheye gitti. İstanbul’dan kaçırılan Alemdar gemisi 1921’de bu mücadelenin simgelerinden biri oldu.',
  'Az sayıdaki uçakla cephede keşif ve destek uçuşları yapıldı; pilotlardan biri Vecihi (Hürkuş) idi. 1925’te Türk Tayyare Cemiyeti kuruldu; 1930’larda Sabiha Gökçen ilk Türk kadın savaş pilotu oldu.',
  'Sakarya’da (1921) ve Büyük Taarruz’da (1922) zafer kazanıldı. Mudanya Mütarekesi 11 Ekim 1922’de, Lozan Antlaşması 24 Temmuz 1923’te imzalandı. Saltanat 1 Kasım 1922’de kaldırıldı, Cumhuriyet 29 Ekim 1923’te ilan edildi, halifelik 3 Mart 1924’te kaldırıldı.',
  'Öğretim birliği kanunu 3 Mart 1924’te, yeni Türk harfleri 1 Kasım 1928’de kabul edildi. Türk Tarih Kurumu 1931’de, Türk Dil Kurumu 1932’de kuruldu; 1933’te Darülfünun’un yerini İstanbul Üniversitesi aldı.',
  'Türk Medenî Kanunu 17 Şubat 1926’da kabul edildi. Kadınlar 1930’da belediye, 5 Aralık 1934’te milletvekili seçme ve seçilme hakkı kazandı. Soyadı Kanunu 21 Haziran 1934’te çıktı; Mustafa Kemal’e 24 Kasım 1934’te “Atatürk” soyadı verildi.',
  'Mustafa Kemal Ağustos 1925’te Kastamonu gezisinde şapkayı tanıttı; Şapka Kanunu 25 Kasım 1925’te kabul edildi. Aynı yıl tekke ve zaviyeler kapatıldı, uluslararası takvim ve saat benimsendi; ölçüler 1931’de değişti.',
  'Anadolu Ajansı 6 Nisan 1920’de kuruldu. Halkevleri 1932’de açıldı. 1936’da Ankara Devlet Konservatuvarı, 1937’de İstanbul Resim ve Heykel Müzesi kuruldu.',
  'Montrö Sözleşmesi (20 Temmuz 1936) Boğazlar’ı Türk denetimine bıraktı. Ordu 1930’larda büyük manevralarla sınandı; Atatürk 1937 Trakya Manevraları’nı yerinde izledi.',
  'Aşar vergisi 1925’te kaldırıldı; aynı yıl bugünkü Atatürk Orman Çiftliği kuruldu. 1934’te uygulanmaya başlanan Birinci Beş Yıllık Sanayi Planı ile Kayseri ve Nazilli gibi yerlerde fabrikalar açıldı.',
  'Türkiye Cumhuriyet Merkez Bankası’nın kanunu 1930’da çıktı. Merkez Hıfzıssıhha Enstitüsü 1928’de kuruldu; aşı üretti ve salgınlarla mücadele etti. Türkiye ilk olimpiyat altınlarını 1936 Berlin’de güreşte kazandı.',
  'Cumhuriyet’in ilk yıllarında demiryolu öncelikli yatırımdı: ray Sivas’a 1930’da ulaştı, 1932’de Samsun–Sivas hattı tamamlandı; yabancı şirketlerin işlettiği hatlar satın alındı.',
  'Çok partili hayat 1924’te ve 1930’da denendi. Türkiye 1932’de Milletler Cemiyeti’ne üye oldu; “Yurtta sulh, cihanda sulh” ilkesiyle Balkan Antantı (1934) ve Sadabat Paktı (1937) imzalandı.',
];
export const VAULTS: Vault[] = (() => {
  const out: Vault[] = [], R = MUSE2.ring, { x0, x1, z0, z1 } = MUSE2;
  const push = (c: [number, number], w: number, d: number, wallSide: Vault['wallSide']) => out.push({ i: out.length, c, w, d, wallSide, title: VAULT_TITLES[out.length], text: VAULT_TEXTS[out.length] });
  // yürüyüş sırası: ön koridor (girişten sağa) → sağ yan → arka → sol yan
  for (let k = 0; k < 4; k++) { const w = (z1 - z0) / 4; push([x0 + R / 2, z0 + w * (k + 0.5)], R, w, '-x'); }
  for (let k = 0; k < 5; k++) { const w = (INNER.x1 - INNER.x0) / 5; push([INNER.x0 + w * (k + 0.5), z1 - R / 2], w, R, '+z'); }
  for (let k = 3; k >= 0; k--) { const w = (z1 - z0) / 4; push([x1 - R / 2, z0 + w * (k + 0.5)], R, w, '+x'); }
  for (let k = 4; k >= 0; k--) { const w = (INNER.x1 - INNER.x0) / 5; push([INNER.x0 + w * (k + 0.5), z0 + R / 2], w, R, '-z'); }
  return out;
})();

/** 1. bölüm vitrinleri (nesneler temsilîdir) */
export interface Showcase { id: string; title: string; text: string; at: [number, number]; size: V3; kind: 'kiyafet' | 'esya' | 'fox' | 'hediye' | 'baston' | 'sofra' }
export const SHOWCASES: Showcase[] = (() => {
  const { x0, x1, z0, z1 } = MUSE1, out: Showcase[] = [];
  const items: Omit<Showcase, 'at' | 'size'>[] = [
    { id: 'kiyafet', kind: 'kiyafet', title: 'Kıyafetleri', text: 'Atatürk’ün sivil kıyafetleri ve mareşal üniforması, bu bölümün sonundaki İnkılap Kulesi’nde sergilenir. (Vitrindeki nesneler temsilîdir.)' },
    { id: 'esya', kind: 'esya', title: 'Kişisel eşyaları', text: 'Günlük kullandığı kişisel eşyaları: kalem, saat, dürbün gibi nesneler. (Temsilî)' },
    { id: 'baston', kind: 'baston', title: 'Bastonları', text: 'Atatürk’ün kullandığı bastonlardan bazıları. (Temsilî; karttaki fotoğraf Konya Atatürk Evi’ndeki bastonudur.)' },
    { id: 'hediye', kind: 'hediye', title: 'Kendisine verilen hediyeler', text: 'Yurt içinden ve dışından Atatürk’e sunulan hediyelerden örnekler; fotoğraftaki levha, Türk alfabesinin kabulünün (1 Kasım 1928) yıldönümü nedeniyle hediye edilmiştir. (Vitrindekiler temsilî)' },
    { id: 'sofra', kind: 'sofra', title: 'Sofra ve yazı takımları', text: 'Kullandığı sofra ve yazı takımlarından örnekler. (Temsilî)' },
  ];
  const step = (x1 - x0 - 8) / (items.length - 1);
  items.forEach((it, i) => out.push({ ...it, at: [x0 + 4 + i * step, i % 2 ? z1 - 1.6 : z0 + 1.6], size: [3.2, 2.2, 1.4] }));
  return out;
})();

/** Foks müzenin son bölümünde sergilenir (Cumhuriyet Kulesi'nin yanı); sahnede kitaplığın içinde */
export const FOKS: Showcase = { id: 'fox', kind: 'fox', title: 'Köpeği Foks', at: [(LIBRARY.x0 + LIBRARY.x1) / 2 - 1, 7.4], size: [3.2, 2.2, 1.4],
  text: 'Atatürk’ün en sevdiği köpeklerden biri; kahverengi bir puanter. Atatürk’ün sağlığında Necdet Pençe tarafından doldurulup saklandı; İrfan Pençe 15 Ekim 1969’da Anıtkabir’e bağışladı. (Model temsilîdir.)' };

/* ---------- kapılar (E ile geçilir) ---------- */
export interface Door { id: string; label: string; level: Level; at: [number, number]; to: { level: Level; x: number; z: number; yaw: number } }
const MM = towers().find((t) => t.name === 'Misak-ı Millî')!, MH = towers().find((t) => t.name === 'Müdafaa-i Hukuk')!;
/** Müzenin gerçek çıkışı: Müdafaa-i Hukuk Kulesi'nin meydana bakan yüzü (dışarıdan yalnız görünür; giriş Misak-ı Millî'dendir) */
export const EXIT_AT: [number, number] = [MH.pos[0], MH.pos[2] + 6];
/** 2. bölümün giriş duvarındaki iki kapı: ön koridorun ortadaki iki tonoz panosunun arasında kalsın (panolar z = ±6,25'te, 4,2 m) */
export const MUSE2_DOOR_Z = 2.2;
export const DOORS: Door[] = [
  { id: 'muze-giris', label: 'Müzeye gir (Misak-ı Millî Kulesi)', level: 'out', at: [MM.pos[0], MM.pos[2] - 6.6], to: { level: 'muze1', x: MUSE1.x0 + 2, z: (MUSE1.z0 + MUSE1.z1) / 2, yaw: -Math.PI / 2 } },
  { id: 'muze1-cik', label: 'Müzeden çık', level: 'muze1', at: [MUSE1.x0 + 0.8, (MUSE1.z0 + MUSE1.z1) / 2], to: { level: 'out', x: MM.pos[0], z: MM.pos[2] - 9, yaw: Math.PI } },
  { id: 'muze1-ileri', label: 'Panorama bölümüne geç', level: 'muze1', at: [MUSE1.x1 - 0.8, (MUSE1.z0 + MUSE1.z1) / 2], to: { level: 'muze2', x: MUSE2.x0 + MUSE2.ring / 2, z: -2, yaw: -Math.PI / 2 } },
  { id: 'muze2-geri', label: '1. bölüme dön', level: 'muze2', at: [MUSE2.x0 + 0.8, -MUSE2_DOOR_Z], to: { level: 'muze1', x: MUSE1.x1 - 2, z: (MUSE1.z0 + MUSE1.z1) / 2, yaw: Math.PI / 2 } },
  { id: 'muze2-cik', label: 'Müzeden çık (Müdafaa-i Hukuk Kulesi)', level: 'muze2', at: [MUSE2.x0 + 0.8, MUSE2_DOOR_Z], to: { level: 'out', x: MH.pos[0], z: MH.pos[2] + 13, yaw: -Math.PI / 2 } },
];
export const DOOR_REACH = 2.2;

/* ---------- seviye: zemin ve çarpışma ---------- */
export const levelFloor = (lv: Level) => (lv === 'muze1' ? MUSE1.y : lv === 'muze2' ? MUSE2.y : null);
/** Müze içinde geçilemeyen yerler: dış duvarlar, iç bölüm duvarları (kapı boşlukları hariç), panorama maketleri, vitrinler */
export function museumBlocked(lv: Level, x: number, z: number, r: number): boolean {
  if (lv === 'muze1') {
    if (x < MUSE1.x0 + r || x > MUSE1.x1 - r || z < MUSE1.z0 + r || z > MUSE1.z1 - r) return true;
    return SHOWCASES.some((s) => Math.abs(x - s.at[0]) < s.size[0] / 2 + r && Math.abs(z - s.at[1]) < s.size[2] / 2 + r);
  }
  if (x < MUSE2.x0 + r || x > MUSE2.x1 - r || z < MUSE2.z0 + r || z > MUSE2.z1 - r) return true;
  // iç bölüm: yalnız koridor, oda kapıları, yarım daire odaların seyir alanı ve kitaplık yürünür; gerisi dolu
  if (x > INNER.x0 - 0.3 - r && x < INNER.x1 + 0.3 + r && Math.abs(z) < INNER.z1 + 0.3 + r && x < LIBRARY.x0 + 0.3 + r) {
    const t = PANO_WALL_T / 2, inCorr = Math.abs(z) < CORR - t - r && (x < LIBRARY.x0 - 0.15 - r || Math.abs(z) < 2 - r);
    return !inCorr && !PANORAMAS.some((p) => {
      const s = Math.cos(p.theta), dx = x - p.c[0], dz = (z - p.c[1]) * s;                 // dz: duvardan odanın içine
      if (Math.abs(dx) < 1.3 + r && Math.abs(dz - 3.4) < 0.25 + r) return false;                    // seyir bankı
      return (Math.abs(dx) < PANO_DOOR.w / 2 - r && Math.abs(dz) < t + r + 0.1) || (dz > t + r && Math.hypot(dx, dz) < p.r - PANO_MAKET - 0.1 - r);
    });
  }
  if (Math.abs(Math.abs(z) - INNER.z1) < 0.3 + r && x < INNER.x1 + 0.3 + r && x > INNER.x0) return true;
  if (Math.abs(x - INNER.x1) < 0.3 + r && Math.abs(z) < INNER.z1 + 0.3 + r) return true;
  // kitaplık duvarları (ön tarafta kapı)
  if (Math.abs(x - FOKS.at[0]) < FOKS.size[0] / 2 + r && Math.abs(z - FOKS.at[1]) < FOKS.size[2] / 2 + r) return true;
  const L = LIBRARY, wall = 0.3 + r;
  if (x > L.x0 - wall && x < L.x1 && z > L.z0 - wall && z < L.z1 + wall) {
    if (Math.abs(z - L.z0) < wall || Math.abs(z - L.z1) < wall) return true;
    if (Math.abs(x - L.x0) < wall && Math.abs(z) > 2 - r) return true;
    if (x > L.x1 - 2.2 - r || (Math.abs(z) > L.z1 - 1.4 - r && x > L.x0 + 0.5)) return true;   // raflar
  }
  return false;
}

/* ---------- incelenebilir noktalar ---------- */
export interface Exhibit { id: string; level: Level; at: V3; reach: number; title: string; kicker: string; text: string; source?: { title: string; url: string } }
const SRC_HALL = { title: 'Kültür ve Turizm Bakanlığı — Anıtkabir', url: 'https://www.ktb.gov.tr/TR-96392/anitkabir.html' };
const SRC_MUSE = { title: 'Kültür Portalı — Atatürk ve Kurtuluş Savaşı Müzesi', url: 'https://www.kulturportali.gov.tr/turkiye/ankara/gezilecekyer/anitkabr-ataturk-ve-kurtulus-savasi-muzes' };
const SRC_VAULT = { title: 'Anıtkabir resmî sitesi — Tonozlu Galeriler', url: 'https://www.anitkabir.tsk.tr/03_muzeler/tonozlu_galeriler.html' };
const SRC_LIB = { title: 'Anıtkabir resmî sitesi — Çalışma Ofisi ve Atatürk’ün Özel Kitaplığı', url: 'https://www.anitkabir.tsk.tr/03_muzeler/calisma_ofisi_ve_ataturk_ozel_kitapligi.html' };
export const EXHIBITS: Exhibit[] = [
  { id: 'lahit', level: 'out', at: [SARCOPHAGUS[0], PODIUM_H + 1.5, 0], reach: 7, kicker: 'Şeref Holü', title: 'Sembolik lahit', source: SRC_HALL,
    text: 'Tek parça kırmızı mermerden yapılmış, yaklaşık 40 ton ağırlığındaki sembolik lahit, büyük pencerenin bulunduğu nişte durur. Taş, Osmaniye’nin Bahçe yöresindeki Gâvur Dağları’ndan getirilmiştir. Atatürk’ün naaşı lahdin tam altındaki (yaklaşık 7 m aşağıda), sekizgen planlı mezar odasındadır.' },
  { id: 'pencere', level: 'out', at: [HALL.x1 - 1, PODIUM_H + 6, 0], reach: 5, kicker: 'Şeref Holü', title: 'Ankara Kalesi’ne bakan pencere', source: SRC_HALL,
    text: 'Lahdin arkasındaki büyük pencere Ankara Kalesi’ne bakar. Niş beyaz Afyon mermeriyle kaplıdır; pencerenin bronz parmaklığı, birbirine kenetlenen yonca yaprağı motiflerinden oluşur; Milano’daki Veneroni Prezati firmasında yapılmıştır.' },
  { id: 'zemin', level: 'out', at: [HALL.x0 + 4, PODIUM_H + 0.2, 0], reach: 4, kicker: 'Şeref Holü', title: 'Kilim desenli mermer zemin', source: SRC_HALL,
    text: 'Kırmızı ağırlıklı zemin, Türk halı ve kilimlerinden alınan koç boynuzu ve “yaba” motifleriyle halı izlenimi verir. Girişte siyah mermerle çevrili kırmızı mermer dikdörtgenler üç girişi işaretler.' },
  { id: 'tavan', level: 'out', at: [(HALL.x0 + HALL.x1) / 2, PODIUM_H + 2, 0], reach: 5, kicker: 'Şeref Holü', title: 'Mozaik tavan ve meşaleler', source: SRC_HALL,
    text: '27 kirişli tavan ve galeri tavanları 16. yüzyıl halı ve kilim desenli mozaiklerle bezelidir. Yan duvarlarda altışar, toplam 12 bronz meşale vardır.' },
  { id: 'galeri', level: 'out', at: [(HALL.x0 + HALL.x1) / 2, PODIUM_H + 1, 14], reach: 6, kicker: 'Şeref Holü', title: 'Yan galeriler', source: SRC_HALL,
    text: 'Holün iki yanında dikdörtgen planlı, mermer zeminli ve dokuzar çapraz tonozla örtülü galeriler vardır; bölmeler siyah mermer şeritlerle ayrılır.' },
  { id: 'inonu', level: 'out', at: [INONU.pos[0], 1, INONU.pos[2]], reach: 6, kicker: 'Tören Meydanı · batı revakının önü', title: 'İsmet İnönü’nün kabri', source: { title: 'Vikipedi — Anıtkabir', url: 'https://tr.wikipedia.org/wiki/An%C4%B1tkabir' },
    text: 'Türkiye Cumhuriyeti’nin ikinci Cumhurbaşkanı İsmet İnönü (1884–1973), 28 Aralık 1973’te devlet töreniyle Anıtkabir’e defnedildi. Kabri, Tören Meydanı’nın batısındaki sütunlu revakta, Atatürk’ün mozolesinin tam karşısındadır. Sembolik lahit, Topçam’dan getirilen pembemsi siyenitle kaplıdır. Yanlarında 1 Nisan 1921 tarihli iki telgraftan alıntı vardır: İnönü’nün Metristepe’den çektiği telgraf ve Atatürk’ün “Siz orada yalnız düşmanı değil, milletin makûs talihini de yendiniz” yanıtı. Naaşı altındaki mezar odasındadır.' },
  ...PANORAMAS.map((p): Exhibit => ({ id: 'pano-' + p.id, level: 'muze2', at: [p.c[0], 1, p.c[1] + Math.cos(p.theta) * 5], reach: 4.6, kicker: `Müze · 2. bölüm · ${p.h} × ${p.w} m`, title: p.title, text: p.text, source: SRC_MUSE })),
  ...VAULTS.map((v): Exhibit => ({ id: 'tonoz-' + v.i, level: 'muze2', at: [v.c[0], 1, v.c[1]], reach: 2.6, kicker: `Müze · 3. bölüm · ${v.i + 1}. tonoz`, title: v.title,
    text: v.text, source: SRC_VAULT })),
  { id: 'kitaplik', level: 'muze2', at: [(LIBRARY.x0 + LIBRARY.x1) / 2, 1, 0], reach: 4, kicker: 'Müze · 4. bölüm', title: 'Atatürk’ün özel kitaplığı', source: SRC_LIB,
    text: 'Bu bölüm 2005’te yeniden düzenlendi; Atatürk’ün kitaplarından 3.123’ü vitrinlerde sergilenir. Kitapların çoğu Fransızca ve Türkçedir; konularda ilk sırada tarih, ardından dil ve edebiyat gelir. Yanındaki bölümde Atatürk, Çankaya Köşkü’ndeki çalışma masasında balmumu heykeliyle canlandırılır. (Raflar temsilîdir.)' },
  { id: 'vitrin-' + FOKS.id, level: 'muze2', at: [FOKS.at[0], 1, FOKS.at[1]], reach: 3, kicker: 'Müze · 4. bölüm', title: FOKS.title, text: FOKS.text, source: SRC_LIB },
  ...SHOWCASES.map((s): Exhibit => ({ id: 'vitrin-' + s.id, level: 'muze1', at: [s.at[0], 1, s.at[1]], reach: 3, kicker: 'Müze · 1. bölüm', title: s.title, text: s.text, source: SRC_MUSE })),
];
/** En yakın kapı ya da incelenebilir nokta */
export function nearestInteract(lv: Level, x: number, z: number): { kind: 'door'; door: Door } | { kind: 'exhibit'; ex: Exhibit } | null {
  for (const d of DOORS) if (d.level === lv && Math.hypot(d.at[0] - x, d.at[1] - z) < DOOR_REACH) return { kind: 'door', door: d };
  let best: Exhibit | null = null, bd = Infinity;
  for (const e of EXHIBITS) { if (e.level !== lv) continue; const d = Math.hypot(e.at[0] - x, e.at[2] - z); if (d < e.reach && d < bd) { bd = d; best = e; } }
  return best ? { kind: 'exhibit', ex: best } : null;
}
