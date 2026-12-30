/** Hierapolis–Pamukkale: metin ve görünüm. Model: scripts/blender/yerler/hierapolis.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'UNESCO: Hierapolis-Pamukkale', url: 'https://whc.unesco.org/en/list/485' };
const K2 = { title: 'Wikipedia: Hierapolis', url: 'https://en.wikipedia.org/wiki/Hierapolis' };
const K3 = { title: 'Ancient Routes Türkiye: Hierapolis', url: 'https://www.ancientroutesturkiye.com/en/hierapolis-ancient-city' };
const K4 = { title: 'Vikipedi: Hierapolis', url: 'https://tr.wikipedia.org/wiki/Hierapolis' };

const yer: Yer = {
  id: 'hierapolis', ad: 'Pamukkale ve Hierapolis', accent: '#2f8ea3', arka: '#e8f1f2',
  bas: { yaw: 1.0, pitch: -0.08 }, foto: {},
  duraklar: [
    { id: 'traverten', name: 'Travertenler', kicker: 'Suyun yaptığı basamaklar', at: [4.4, 20], reach: 8, mark: [-3, 1.2, 20], source: K1, text: 'Yerden sıcak ve kireçli su çıkar. Su soğurken içindeki kireç taşa dönüşür ve bu beyaz havuzları yapar. Kayalık yaklaşık 200 metre yüksektir. Ayakkabını çıkar, havuzlara gir! (Havuzların biçimi temsilîdir.)' },
    { id: 'kanal', name: 'Sıcak su kanalı', kicker: '35–100 °C kaynaklar', at: [4.2, -8], reach: 7, mark: [1.9, 1, -8], source: K1, text: 'Bölgede sıcaklığı 35 ile 100 derece arasında değişen 17 kaynak vardır. Hierapolis bu şifalı su yüzünden kuruldu: hastalar iyileşmek için uzaklardan gelirdi. Suyu kanallarla kente taşıdılar.' },
    { id: 'antikhavuz', name: 'Antik Havuz', kicker: 'Sütunlarla yüzmek', at: [28, 29], reach: 7, mark: [32, 1.6, 37], source: K4, text: 'Bir depremde yıkılan sütunlar, oluşan çukura düştü; sıcak su da çukuru doldurdu. Bugün insanlar bu sütunların arasında yüzer. Su yaz kış yaklaşık 36 derecedir.' },
    { id: 'plutonion', name: 'Plutonion', kicker: 'Yeraltı tanrısının kapısı', at: [63, -8.4], reach: 7, mark: [63, 2.4, -16], source: K2, text: 'Bu mağaradan zehirli gaz çıkar. Eskiler burayı yeraltı tanrısı Pluton’un kapısı sanırdı. İçeri salınan hayvanlar ölür, nefesini tutan rahipler sağ çıkardı. (Heykeller temsilîdir.)' },
    { id: 'tiyatro', name: 'Tiyatro', kicker: 'Beş kapı, altı niş', at: [93, 34], reach: 9, mark: [86, 7, 34], source: K2, text: 'Türkiye’nin en iyi korunmuş sahnelerinden biri buradadır. Sahnenin beş kapısı ve altı nişi vardır, sütunlar üst üste dizilir. Oturma yerleri iki kuşak hâlinde 50 sıradır. (Oyunda sıra sayısı azaltıldı.)' },
    { id: 'cadde', name: 'Frontinus Caddesi', kicker: '14 metre genişlik', at: [30, -78], reach: 9, mark: [25, 2.6, -84], source: K2, text: 'Kentin ana caddesi yaklaşık 14 metre genişti. İki yanında dükkânlar ve evler sıralanırdı. Caddenin altındaki kanal, yağmur ve kirli suyu taşırdı. (Boyu kısaltıldı.)' },
    { id: 'latrina', name: 'Latrina', kicker: 'Ortak tuvalet', at: [45.4, -124], reach: 7, mark: [47.5, 1.6, -130], source: K3, text: 'Yolcular kente girince buraya uğrardı: burası herkesin kullandığı bir tuvaletti. Delikli taş sıraların altından sürekli su akar, önündeki küçük kanalda temizlenirdi. (İç ayrıntılar temsilîdir.)' },
    { id: 'kapi', name: 'Frontinus Kapısı', kicker: 'MS 84–86', at: [30, -146], reach: 9, mark: [30, 4, -150], source: K2, text: 'Üç kemerli kapıyı vali Frontinus yaptırdı. İki yanındaki yuvarlak kuleler savunmadan çok gösteriş içindir. Kapıdan çıkınca kent biter, mezarlık başlar.' },
    { id: 'nekropol', name: 'Kuzey nekropolü', kicker: 'Dünyanın ilk makinelerinden biri', at: [28.6, -184], reach: 8, mark: [25.6, 2.2, -184], source: K2, text: 'Yolun iki yanında 1.200’den çok mezar var. Şifa bulamayanlar buraya gömüldü. Ammianos’un lahdinde su çarkıyla çalışan bir taş testere görülür; krank kolu gösteren bilinen en eski resimdir. (Lahitlerin yeri temsilîdir.)' },
    { id: 'sehitlik', name: 'Aziz Filipus Şehitliği', kicker: 'Sekizgen kilise', at: [146, -66], y: 24, reach: 9, mark: [150.6, 25.8, -66], source: K2, text: 'İsa’nın havarilerinden Filipus’un burada öldürüldüğüne inanılır. 5. yüzyılda onun anısına bu sekizgen yapı yapıldı. Çevresinde gelenlerin kaldığı 28 küçük oda vardı.' },
  ],
  giris: { kicker: 'Denizli · Pamukkale', title: 'Pamukkale ve Hierapolis', intro: 'Beyaz havuzlarda yürü, sütunlu havuzu ve tiyatroyu gör, uzun caddeden mezarlar kentine çık.', note: 'Yapıların türü, sırası ve verilen ölçüler kaynaklara göredir. Uzaklıklar kısaltıldı, tiyatro ve beyaz yamaç küçültüldü; havuzların biçimi, yıkıntılar ve mezarların yeri temsilîdir.', cta: 'Yürümeye başla' },
  gorev: 'Beyaz kentin on durağını gör', son: { title: 'Suyun kurduğu kent', text: 'Travertenlerden şehitliğe bütün Hierapolis’i gezdin.', kal: 'Hierapolis’te kal' },
  hava: { sis: '#eee9df', yakin: 420, uzak: 3800, pozlama: 0.98 },
  ufuk: { sirt: [[3800, 520, '#9aa5ab']], taban: -96 },
  insan: [8, 7], ses: { freq: 340, gain: 0.1 },
};
export default yer;
