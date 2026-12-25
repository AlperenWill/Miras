/** Kremna: metin ve görünüm. Model: scripts/blender/yerler/kremna.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Türkiye Turizm Ansiklopedisi: Kremna Antik Kenti', url: 'https://turkiyeturizmansiklopedisi.com/kremna-antik-kenti' };
const K2 = { title: 'Türkiye Turizm Ansiklopedisi: Kremna “Q” Yapısı', url: 'https://turkiyeturizmansiklopedisi.com/kremna-antik-kenti-imparatorluk-kutuphane-hamam-yapisi-veya-q-yapisi' };
const K3 = { title: 'Pisidia Heritage Trail: Cremna', url: 'https://pisidiaheritagetrail.com/en/ancient-cities/cremna' };
const K4 = { title: 'Sagalassos Vakfı: Kremna Antik Kenti', url: 'http://www.sagalassosvakfi.org/kremna-antik-kenti/' };

const yer: Yer = {
  id: 'kremna', ad: 'Kremna Antik Kenti', accent: '#7a6a3f', arka: '#eceae2',
  bas: { yaw: -Math.PI / 2, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'kusatma', name: 'Kuşatma tepesi', kicker: 'Romalı askerlerin yığdığı toprak', at: [-82, -18], reach: 9, mark: [-76, 5, -18], source: K4, text: '278’de Lydios adlı bir haydut kenti ele geçirdi. Roma ordusu surun karşısına bu yapay tepeyi yığdı ve üstünden sura atış yaptı. Tepe bugün hâlâ görülür. (Burada sura yaklaştırıldı.)' },
    { id: 'sur', name: 'Batı suru', kicker: 'Uçurumsuz tek yön', at: [-59, 3], reach: 8, mark: [-65, 3, 6.6], source: K1, text: 'Kremna adı “uçurum” sözünden gelir. Üç yanı sarp kayalıktır; düşman ancak batıdan yaklaşabilirdi. Bu yüzden en kalın sur buraya yapıldı. Duvar yaklaşık iki metre kalınlıktadır.' },
    { id: 'cadde', name: 'Sütunlu cadde', kicker: 'Dükkânlar arasında', at: [-32, 0], reach: 8, mark: [-33, 2.4, -5], source: K3, text: 'Kentin ana caddesinin iki yanında sütunlar ve dükkânlar vardı. Roma imparatoru Augustus buraya emekli askerlerini yerleştirdi; sokaklarda Latince ve Yunanca birlikte duyulurdu. (Dükkânların sayısı temsilîdir.)' },
    { id: 'gecit', name: 'Kemerli geçit', kicker: 'Meydana açılan kapı', at: [-13, 0], reach: 7, mark: [-8.6, 6.4, 0], source: K1, text: 'Cadde anıtsal bir geçitle meydana bağlanırdı. Kemerin taşları harçsız durur: Her taş yanındakini sıkıştırır, en üstteki kilit taşı hepsini tutar.' },
    { id: 'fal', name: 'Fal taşı', kicker: 'Zar at, taşı oku', at: [20, 3.2], reach: 6, mark: [20, 1.9, 0], source: K3, text: 'Meydanın ortasındaki bu dikmede 56 kehanet yazılıydı. İnsanlar kemik zar atar, çıkan sayıya karşılık gelen satırı okurdu: Yola çıkmalı mı, beklemeli mi? (Buradaki yazı yalnız işarettir, gerçek metin değildir.)' },
    { id: 'bazilika', name: 'Bazilika', kicker: 'Mahkeme ve ticaret salonu', at: [20, -31], reach: 8, mark: [24, 2.4, -34.8], source: K1, text: 'Meydanın yanındaki uzun salonda davalara bakılır, anlaşmalar yapılırdı. Yazıtlar buranın imparator Hadrianus döneminde yapıldığını gösteriyor. İki sıra ayak salonu üç bölüme ayırırdı.' },
    { id: 'kutuphane', name: 'Heykelli salon', kicker: 'Kütüphane olduğu düşünülüyor', at: [30, 46], reach: 9, mark: [20.9, 2.4, 49.8], source: K2, text: 'Bu salonda dokuz heykel bulundu: Aphrodite, Apollon, Herakles, Athena ve ötekiler. Kaçak kazıcılar bir bölümünü çıkarıp satmıştı. 1970’te başlayan kazı kalanı kurtardı; heykeller Burdur Müzesi’ndedir. (Heykellerin yeri ve duruşu temsilîdir.)' },
    { id: 'hamam', name: 'Isıtılan oda', kicker: 'Duvarın içinden geçen borular', at: [13.5, 46], reach: 6, mark: [9.2, 1.8, 50], source: K2, text: 'Duvardaki pişmiş toprak borular ısıtma içindi. Arkeologlar buradan yapının sonradan hamama çevrildiğini anladı. Kentler böyledir: Bir yapının işi değişir, duvarları kalır.' },
    { id: 'ucurum', name: 'Uçurum', kicker: 'Aksu vadisi', at: [79, 2], reach: 9, mark: [86, 1.6, 2], source: K1, text: 'Aşağıda Aksu’nun aktığı vadi var; eski adı Kestros’tur. Yaklaşık 1.100–1.250 metre yükseklikteki kent bütün yolu gözlerdi. Kuşatmada kentten çıkacak yer yoktu. (Vadinin biçimi yaklaşıktır.)' },
  ],
  giris: { kicker: 'Burdur · Bucak', title: 'Kremna Antik Kenti', intro: 'Kuşatma tepesinden surlara gir, meydandaki fal taşını oku, uçurumun kenarına kadar yürü.', note: 'Heykelli salonun ölçüleri kazı yayınına göredir. Öteki yapıların aralıkları ve yıkık bölümleri temsilîdir.', cta: 'Kente gir' },
  gorev: 'Kremna’nın dokuz durağını gör', son: { title: 'Uçurumun kenti', text: 'Kuşatma tepesinden uçuruma kadar yürüdün.', kal: 'Kentte kal' },
  hava: { sis: '#dbe4ea', yakin: 280, uzak: 3000, pozlama: 1.05 },
  ufuk: { sirt: [[2800, 520, '#93a2ac']], taban: -160 },
  insan: [6, 5], ses: { freq: 340, gain: 0.1 },
};
export default yer;
