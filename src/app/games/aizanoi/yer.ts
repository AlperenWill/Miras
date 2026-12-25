/** Aizanoi: metin ve görünüm. Model: scripts/blender/yerler/aizanoi.py */
import type { Yer } from '../shared/yer/tur';

const TAP = { title: 'Dumlupınar Üniversitesi, Aizanoi: Zeus Tapınağı', url: 'https://aizanoi.dpu.edu.tr/tr/index/sayfa/13865/zeus-tapinagi' };
const TIY = { title: 'Dumlupınar Üniversitesi, Aizanoi: Tiyatro–Stadion Yapı Kompleksi', url: 'https://aizanoi.dpu.edu.tr/tr/index/sayfa/13866/tiyatro-stadion-yapi-kompleksi' };
const HAM = { title: 'Dumlupınar Üniversitesi, Aizanoi: Mozaikli Hamam', url: 'https://aizanoi.dpu.edu.tr/tr/index/sayfa/13870/mozaikli-hamam' };
const CAD = { title: 'Dumlupınar Üniversitesi, Aizanoi: Sütunlu Cadde', url: 'https://aizanoi.dpu.edu.tr/tr/index/sayfa/13871/sutunlu-cadde' };
const MAC = { title: 'Dumlupınar Üniversitesi, Aizanoi: Macellum / Borsa', url: 'https://aizanoi.dpu.edu.tr/tr/index/sayfa/13872/macellum-borsa' };
const KOP = { title: 'Dumlupınar Üniversitesi, Aizanoi: Penkalas ve köprüler', url: 'https://aizanoi.dpu.edu.tr/tr/index/sayfa/13880/penkalas-ve-kopruler' };
const UNE = { title: 'UNESCO Geçici Liste: Aizanoi Antik Kenti', url: 'https://whc.unesco.org/en/tentativelists/5724/' };
const TTA = { title: 'Türkiye Turizm Ansiklopedisi: Aizanoi', url: 'https://turkiyeturizmansiklopedisi.com/aizanoi' };

const yer: Yer = {
  id: 'aizanoi', ad: 'Aizanoi', accent: '#8a6f4a', arka: '#ebe5d6',
  bas: { yaw: 0.12, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'meydan', name: 'Zeus Tapınağı', kicker: 'Podyumun önü', at: [1, 44], reach: 6, mark: [0, 9, 20], source: TAP, text: 'Tapınak 35 × 53 metrelik bir podyumun üstünde yükselir. Dar yüzünde 8, uzun yüzünde 15 İyon sütunu vardı. Yapımına İmparator Domitianus döneminde, MS 92’de başlandı. (Oyunda hangi sütunların ayakta durduğu ve yükseklikler temsilîdir.)' },
    { id: 'akroter', name: 'Çatıdan inen yüz', kicker: 'Akroter', at: [-8.6, 41], reach: 4, mark: [-9.8, 2.6, 38.4], source: TAP, text: 'Akantus yapraklarının arasından bakan bu kadın büstü, çatının tepesini süsleyen akroterdi. Kybele olarak yorumlanır; öteki alınlıkta Zeus olduğu düşünülür. Aynı tapınakta iki inancın yan yana durduğu fikri buradan gelir. (Büst elle yeniden modellendi.)' },
    { id: 'sella', name: 'Kutsal oda', kicker: 'Sella', at: [0, 0], y: 3.9, reach: 5, mark: [0, 6.5, -8], source: UNE, text: 'Tanrı heykelinin durduğu iç oda burasıydı. Sütunlarla duvar arasında geniş, boş bir dolaşma yeri bırakılmıştır; bu düzene pseudodipteros denir. 1970 Gediz depreminde zarar gören tapınak onarıldı.' },
    { id: 'cavdar', name: 'Çavdar atlıları', kicker: 'Duvardaki çizikler', at: [-7.4, -4], y: 3.9, reach: 3.5, mark: [-5.7, 5.7, -4], source: TTA, text: 'Yüzyıllar sonra tapınak tepesini Çavdar Tatarları hisar olarak kullandı. Duvarlara at ve atlı figürleri kazıdılar. İlçenin adı da buradan gelir: Çavdarhisar. (Çizimlerin yeri ve biçimi temsilîdir.)' },
    { id: 'alt', name: 'Tapınağın altı', kicker: 'Tonozlu mekân', at: [0, -5], y: -2.3, reach: 5, mark: [0, 0.6, 2], source: TAP, text: 'Kutsal odanın altında, arkadaki merdivenle inilen büyük bir tonozlu mekân vardır. Yerel ana tanrıça Meter Steunene’nin (Kybele) kültüyle ilgili olabileceği düşünülür; bu bir yorumdur, kesin değildir.' },
    { id: 'sahne', name: 'Tiyatro', kicker: 'Ortak sahne binası', at: [-44, -23], y: 0, reach: 6, mark: [-44, 4, -34], source: TIY, text: 'Tiyatro ile stadyum tek bir sahne binasını paylaşır: bir yüzü oyunculara, öteki yüzü koşuculara bakar. Kazı ekibi, bilinen tek örneğin bu olduğunu yazıyor. Tiyatronun yaklaşık 10 bin kişi aldığı düşünülür. (Başka kaynaklar daha yüksek sayı verir.)' },
    { id: 'stadyum', name: 'Stadyum', kicker: 'Koşu alanı', at: [-44, 10], y: 0, reach: 6, mark: [-44, 2, 26], source: TIY, text: 'Alçak tribünler arasında uzanan koşu alanı, orta kısmında hafifçe genişler. Batı tribününde soylular için yapılmış localar vardı. Yapım MS 1. yüzyılda başladı, eklemeler 3. yüzyıla kadar sürdü. (Oyunda alanın boyu kısaltıldı.)' },
    { id: 'kopru', name: 'Penkalas Köprüsü', kicker: 'Mermer köprü', at: [40, 22], y: 0.5, reach: 5, mark: [40, 1.6, 26], source: KOP, text: 'Kentin içinden akan Penkalas (bugün Kocaçay) üzerinde dört mermer köprü vardı; ikisi hâlâ duruyor. Yazıta göre birini Marcus Ulpius Appuleius Eurykles yaptırdı, açılışı MS 157’de oldu. Kıyılardaki kesme taş duvarlar taşkına karşıydı. (Kemer sayısı ve ölçüler temsilîdir.)' },
    { id: 'ferman', name: 'Enflasyona karşı taş', kicker: 'Macellum', at: [52.2, 21], reach: 4, mark: [54, 1.8, 21.6], source: MAC, text: 'Yuvarlak yapının taş levhalarında İmparator Diocletianus’un MS 301 tarihli fermanı kazılıdır: imparatorluk pazarlarındaki malların tavan fiyatları, Latince ve Yunanca. Amaç enflasyonu durdurmaktı. Yapı, 1970 depreminde yıkılan caminin altından çıktı. (Levhalardaki yazı temsilîdir, okunur bir kopya değildir.)' },
    { id: 'cadde', name: 'Sütunlu cadde', kicker: 'Yeniden kullanılan taşlar', at: [60, 0], y: 0.15, reach: 6, mark: [57, 3, -4], source: CAD, text: 'MS 5. yüzyılın başında yapılan caddenin yaklaşık 450 metre uzandığı düşünülür. Sütunları ve üst yapısı eski yapılardan, özellikle Artemis Tapınağı’ndan sökülüp getirildi; bu yüzden parçalar birbirine tam uymaz. Arkasında bir sıra dükkân vardı.' },
    { id: 'stel', name: 'Taştan kapılar', kicker: 'Mezar taşları', at: [18, 46], reach: 5, mark: [20.4, 2.6, 47.2], source: TTA, text: 'Aizanoi’nin mezar taşları kapı biçimindedir: ölünün geçtiği kapı. Erkekler için boğa, aslan ya da kartal; kadınlar için yün sepeti ve ayna işlenirdi. (Taşların sırası ve bezemesi temsilîdir.)' },
    { id: 'mozaik', name: 'Mozaikli hamam', kicker: 'Çatı altındaki taban', at: [13, -37.6], reach: 5, mark: [13, 1, -42], source: HAM, text: 'MS 2–3. yüzyılda yapılan hamam 50 × 46 metredir. Tabandaki mozaikte Dionysos’un yoldaşları satyros ile mainad yer alır. Hamamın ana mekânı sonra piskoposluk yapısına çevrildi. (Oyundaki mozaik geometrik bir temsildir, asıl sahneyi göstermez.)' },
  ],
  giris: { kicker: 'Kütahya · Çavdarhisar', title: 'Aizanoi', intro: 'Tapınağa çık, altına in, tiyatrodan stadyuma geç, köprünün ötesinde fiyat listesini oku.', note: 'Bilgiler kazı ekibinin üniversite sayfaları, UNESCO ve ansiklopedilerden alındı. Yapılar arasındaki uzaklıklar kısaltıldı; yükseklikler, bezemeler ve yazılar temsilîdir.', cta: 'Tapınağa yürü' },
  gorev: 'Kentin on iki durağını gör', son: { title: 'Bin metrede bir kent', text: 'Zeus ile Kybele, oyuncu ile koşucu, imparator ile pazarcı: hepsi aynı taşların arasından geçti.', kal: 'Kentte kal' },
  hava: { sis: '#e2e4da', yakin: 240, uzak: 2400, pozlama: 0.9 },
  ufuk: { sirt: [[2200, 200, '#93a08c']], taban: -5 },
  insan: [7, 7], ses: { freq: 210, gain: 0.05 },
};
export default yer;
