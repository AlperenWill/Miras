/** Pisidia Antiokheia: metin ve görünüm. Model: scripts/blender/yerler/pisidia_antiokheia.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Yalvaç Belediyesi: Pisidia Antiokheia', url: 'https://yalvac.bel.tr/kentrehberidetay/696' };
const K2 = { title: 'KÜRE Ansiklopedi: Pisidia Antiokheia Antik Kenti', url: 'https://kureansiklopedi.com/tr/detay/pisidia-antiokheia-antik-kenti-d6ee0' };
const K3 = { title: 'Kültür Portalı: Pisidia Antiokheia Su Kemerleri', url: 'https://www.kulturportali.gov.tr/turkiye/isparta/gezilecekyer/pisidia-antiokheia-su-kemerleri' };

const yer: Yer = {
  id: 'pisidia-antiokheia', ad: 'Pisidia Antiokheia', accent: '#a5613f', arka: '#efeae0',
  bas: { yaw: -Math.PI / 2, pitch: 0.04 }, foto: {},
  duraklar: [
    { id: 'kapi', name: 'Batı Kapısı', kicker: 'Üç kemerli giriş', at: [-97, 20], reach: 9, mark: [-99, 1.1, 13.4], source: K1, text: 'Bu kapı 12 metre yüksekti ve üç kemeri vardı. Bugün yalnız ayakları duruyor. Üstünü süsleyen taşlar yanda dizili: deniz atı, çelenk ve diz çökmüş bir esir. (Kabartmalar yalınlaştırıldı.)' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Yola yer kalmayınca', at: [-47, -8.5], reach: 8, mark: [-34, 4, -8.5], source: K1, text: 'Tiyatro sonradan büyütüldü. Yeni sıralar caddenin üstüne taşınca ustalar yolu kapatmadı; altından geçirdi. Üst sıraların taşları zamanla başka yapılarda kullanıldı. (Yıkık sıralar temsilîdir.)' },
    { id: 'tunel', name: 'Altından geçen cadde', kicker: 'Taş tonozlu yol', at: [-45, 21.5], reach: 7, mark: [-41, 5.6, 20], source: K1, text: 'Ana cadde burada tiyatronun oturma yerlerinin altına girerdi. Geçit 55 metreye yakındı; burada kısa bir bölümü yeniden kuruldu. Caddenin ortasında kapıya doğru basamak basamak akan bir su vardı.' },
    { id: 'meydan', name: 'Tiberius Meydanı', kicker: 'Yere yazılmış ad', at: [5.5, -20], reach: 8, mark: [9.5, 0.3, -20], source: K2, text: 'Döşemedeki oyuklarda bir zamanlar tunç harfler vardı. Baebius Asiaticus adlı bir görevli, caddenin taşlarını kendi parasıyla döşettiğini böyle duyurdu. Çevredeki dükkânlarda insanlar yer içer, oyun oynardı. (Yazının yalnız adı gösterildi.)' },
    { id: 'propylon', name: 'Propylon', kicker: 'Kutsal alanın kapısı', at: [39, -20], reach: 7, mark: [48.6, 5.8, -22.6], source: K1, text: 'On iki basamağın üstünde üç kemerli bir kapı dururdu. Yakınında imparator Augustus’un yaptıklarını anlatan Latince yazıtın parçaları bulundu. Böylece uzaktaki bir kent imparatorun sözlerini okuyabiliyordu.' },
    { id: 'tapinak', name: 'Augustus Tapınağı', kicker: 'Kayadan bir taban', at: [56, -11], y: 3.6, reach: 9, mark: [68, 5.2, -13], source: K1, text: 'Ustalar tepeyi oydu ve ortada bir kaya kütlesi bıraktı. Tapınak bunun üstüne kuruldu; önünde dört sütun vardı. Yanda dizili taşlarda boğa başları ve meyve çelenkleri görülür. (Friz taşlarının dizilişi temsilîdir.)' },
    { id: 'kaya', name: 'Yarım daire duvar', kicker: 'Kiriş delikleri', at: [101, -20], y: 3.6, reach: 9, mark: [110.6, 7.3, -20], source: K1, text: 'Kayadaki kare deliklere bak: Üst katın ahşap kirişleri bunlara otururdu. Tapınağın arkasını iki katlı, yarım daire bir sütunlu galeri sarardı. Aşağıda sütunların dipleri duruyor.' },
    { id: 'cesme', name: 'Nymphaeum', kicker: 'Kentin su deposu', at: [-10, -63], reach: 8, mark: [-10, 3.2, -76], source: K1, text: 'Dağdan gelen su önce buraya dolardı. Arkadaki U biçimli depo suyu dinlendirir, öndeki 27 metrelik havuz halka açılırdı. Buradan borularla hamama ve evlere dağılırdı.' },
    { id: 'kemer', name: 'Su kemerleri', kicker: 'Yaklaşık 11 kilometrelik yol', at: [5, -112], reach: 10, mark: [17.6, 1, -108], source: K3, text: 'Su, Suçıktı kaynağından tünellerle ve kanallarla gelirdi. Son vadiyi bu kemerlerle aştı. Su kendi ağırlığıyla aksın diye kanal bütün yol boyunca çok az eğimle yapıldı. (Ayakta kalan kemerlerin sayısı yaklaşıktır.)' },
    { id: 'bazilika', name: 'Büyük Bazilika', kicker: 'Aziz Paulus’un kenti', at: [-48, -51.5], reach: 9, mark: [-37.4, 1.6, -51.5], source: K1, text: 'Paulus 1. yüzyılda bu kente geldi ve halka seslendi. Kilise 4. yüzyılda, eski bir sinagogun yerine yapıldığı düşünülen alanda yükseldi. Tabanı mozaikti; bir yazıtta piskopos Optimus’un adı geçer. (Mozaik deseni temsilîdir.)' },
  ],
  giris: { kicker: 'Isparta · Yalvaç', title: 'Pisidia Antiokheia', intro: 'Batı Kapısı’ndan caddeye gir, kayaya oyulmuş tapınağı gör, dağdan gelen suyun izini sür.', note: 'Kent bugünkü yıkık hâliyledir. Yapıların arası kısaltıldı; tonozlu yolun bir bölümü yeniden kuruldu.', cta: 'Kapıdan gir' },
  gorev: 'Antiokheia’nın on durağını gör', son: { title: 'Kaya, su ve yazı', text: 'Batı Kapısı’ndan su kemerlerine kadar kenti gezdin.', kal: 'Kentte kal' },
  hava: { sis: '#dfe6ea', yakin: 280, uzak: 3000, pozlama: 1.05 },
  ufuk: { sirt: [[2800, 520, '#95a4ad']], taban: -60 },
  insan: [7, 6], ses: { freq: 330, gain: 0.08 },
};
export default yer;
