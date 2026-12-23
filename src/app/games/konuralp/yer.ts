/** Prusias ad Hypium: metin ve görünüm. Model: scripts/blender/yerler/konuralp.py */
import type { Yer } from '../shared/yer/tur';
import { yapboz } from '../shared/yer/yapboz';

const K1 = { title: "Ekonomim: Batı Karadeniz'in Efes'i: Konuralp", url: 'https://www.ekonomim.com/sektorler/turizm/bati-karadenizin-efesi-konuralp-haberi-882597' };
const K2 = { title: 'DergiPark: Prusias ad Hypium Tiyatrosu, tonoz örtülü galeriler', url: 'https://dergipark.org.tr/tr/download/article-file/2137036' };
const K3 = { title: "Cumhuriyet: Düzce'de 2 bin yıllık \"tiyatro bileti\" bulundu", url: 'https://www.cumhuriyet.com.tr/yasam/duzcede-kazi-ekibini-sasirtan-olay-2-bin-yillik-tiyatro-bileti-2274650' };
const K4 = { title: "Arkeofili: Düzce'deki antik tiyatroda Apollon heykeli bulundu", url: 'https://arkeofili.substack.com/p/duzcedeki-antik-tiyatroda-apollon' };
const K5 = { title: "Aydınlık: Batı Karadeniz'in görkemli geçmişe sahip antik kenti", url: 'https://www.aydinlik.com.tr/fotogaleri/bati-karadenizin-gorkemli-gecmise-sahip-antik-kenti-prusias-ad-hypium-antik-kent-arkeoloji-haberleri-prusias-ad-hypium-antik-kenti-nerede-kazi-calismasi-339181' };
const K6 = { title: 'Hürriyet Daily News: Excavations in Prusias ad Hypium reveal 10,000-seat theater', url: 'https://hurriyetdailynews.com/excavations-in-prusias-ad-hypium-reveal-10-000-seat-theater-201828' };
const K7 = { title: 'DergiPark: Prusias ad Hypium Tiyatrosu: tonoz örtülü galerilere bakış', url: 'https://dergipark.org.tr/tr/download/article-file/2137036' };
const K8 = { title: 'Milliyet: Kazmayı vurdukça tarih fışkırdı', url: 'https://www.milliyet.com.tr/gundem/kazmayi-vurdukca-tarih-fiskirdi-gizemli-yapilar-tek-tek-ortaya-cikti-ne-oldugunu-zamanla-cozecegiz-7410762' };

const yer: Yer = {
  id: 'konuralp', ad: 'Prusias ad Hypium', accent: '#9a6b3f', arka: '#ece4d2',
  bas: { yaw: 0.08, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'ad', name: 'Prusias ad Hypium', kicker: 'Kentin adı', at: [3.6, 25], reach: 5, mark: [6.5, 1.6, 27], source: K1, text: "Bithynia Kralı I. Prusias'ın ele geçirdiği kent, \"Hypios (Melen) Çayı üzerindeki Prusias\" anlamına gelen adı aldı. Bugün Düzce'nin Konuralp beldesindedir; bazı yazılarda \"Batı Karadeniz'in Efes'i\" diye anılır. (Ele geçirilme tarihi kaynaklarda farklı verilir.)" },
    { id: 'sahne', name: 'Sahne binası', kicker: 'Tiyatro', at: [0, 7.2], y: 1.02, reach: 5, mark: [3.5, 4, 9], source: K2, text: 'Burada durunca bütün sıralar sana bakar. Oyuncular bu sahnede oynardı; arkalarında sütunlarla süslü, üç kapılı bir cephe yükselirdi. Bugün ayakta kalan bölüm azdır; taşların çoğu yere devrilmiş hâlde bulundu. (Cephenin düzeni ve yükseklikler temsilîdir.)' },
    { id: 'bilet', name: 'Pişmiş toprak tiyatro bileti', kicker: 'Alt cavea', at: [-5.6, 0.6], y: 0.02, reach: 3, mark: [-6, 1, 2.2], source: K3, text: 'Kazılarda pişmiş topraktan yapılmış küçük bir tiyatro bileti bulundu. Müze müdürüne göre yaklaşık 2 bin yıllık ve Erken Roma dönemine ait olabilir. (Bulunduğu yer temsilîdir.)' },
    { id: 'thyrsus', name: 'Thyrsus başı', kicker: 'Orkestra', at: [-3.6, 1.4], y: 0.02, reach: 3, mark: [-5.5, 1.2, 2.2], source: K3, text: "Bilet ile birlikte bir Dionysos heykeline ait asa başı (thyrsus) da ortaya çıktı. Thyrsus, şarap ve tiyatro tanrısı Dionysos'un simgesidir. (Bulunduğu yer temsilîdir.)" },
    { id: 'apollon', name: 'Apollon heykeli', kicker: 'Sahne önü', at: [5.4, 0.2], y: 0.02, reach: 4, mark: [6.4, 2, 1.9], source: K4, text: 'Tiyatroda yapılan kazılarda bir Apollon heykeli bulundu. (Heykelin bulunduğu yer ve oyundaki biçimi temsilîdir.)' },
    { id: 'maske', name: 'Maskeli blok', kicker: 'Sahne binası', at: [-9.6, 2], y: 0.02, reach: 4, mark: [-12.6, 0.8, 2.4], source: K5, text: 'Sahne binasının üst yapısına ait bloklarda tragedya, komedya ve drama maskeleri bulunduğu aktarılır. (Bloğun yeri temsilîdir.)' },
    { id: 'tiyatro', name: 'Roma tiyatrosu', kicker: '10 bin kişilik', at: [0, -3], y: 0.02, reach: 5, mark: [0, 6, -20], source: K6, text: 'Kazı ekibine göre yaklaşık 10 bin kişilik tiyatro; orkestra, sahne binası ve üç bölümlü oturma alanından (cavea) oluşur. (Sıra sayısı ve ölçüler temsilîdir.)' },
    { id: 'galeri', name: 'Tonozlu galeriler', kicker: 'Dış duvar', at: [28.6, -4], y: 0.03, reach: 4, mark: [28.6, 1.8, -9], source: K7, text: 'Oturma alanının yamaca yaslanmayan bölümleri, altlarındaki tonoz örtülü galerilerle taşınır. Bu galeriler tiyatronun yapım evrelerini anlamaya yardım eder. (Galerilerin sayısı ve düzeni temsilîdir.)' },
    { id: 'mozaik', name: 'Aslanlı mozaik', kicker: 'Üst portiko', at: [0, -40.6], y: 15.77, reach: 5, mark: [0, 16.169999999999998, -44], source: K5, etkinlik: yapboz({ resim: 'konuralp/mozaik.webp', kol: 4, sat: 4, oran: 1, soru: 'Mozaiği onar: iki parçaya sırayla dokun, yer değiştirsinler', son: 'Aslan yerine oturdu' }), text: "Tiyatronun üst kısmındaki, portikoya bağlı bir yapıda aslan figürlü bir mozaik bulundu. Yetkililer benzerinin Türkiye'de olmadığını söylüyor. (Mozaiğin deseni temsilîdir.)" },
    { id: 'sapel', name: 'Şapel', kicker: 'Kuzey yamaç', at: [-26, -36.6], y: 15.84, reach: 4, mark: [-22.4, 16.64, -37], source: K8, text: 'Tiyatronun kuzey yamacında Hristiyanların ibadet için kullandığı küçük bir yapı bulundu; kazı ekibi doğuya bakan bir apsisi olan bir şapel olduğunu düşünüyor. (Yapının biçimi temsilîdir.)' },
  ],
  giris: { kicker: 'Düzce · Konuralp', title: 'Prusias ad Hypium', intro: 'Sahne yıkıntısını geç, orkestraya in, sıraları tırman, tepedeki mozaiğe çık.', note: 'Bilgiler haber ve makalelerden alındı. Ölçüler, buluntuların yeri ve biçimi, mozaiğin deseni temsilîdir.', cta: 'Tiyatroya yürü' },
  gorev: 'Kentin on durağını gör', son: { title: 'En üst sıradan', text: 'Aşağıda sahne, karşıda ova. İki bin yıl önce burada binlerce kişi aynı yöne bakıyordu.', kal: 'Tiyatroda kal' },
  hava: { sis: '#e3e3d6', yakin: 150, uzak: 1800, pozlama: 1.05 },
  ufuk: { sirt: [[2000, 190, '#8f9f8a']], taban: -4 },
  insan: [6, 6], ses: { freq: 220, gain: 0.05 },
};
export default yer;
