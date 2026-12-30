/** Toprakkale (Osmaniye): metin ve görünüm. Model: scripts/blender/yerler/toprakkale.py */
import type { Yer } from '../shared/yer/tur';

const WIK = { title: 'Wikipedia: Tel Hamdoun', url: 'https://en.wikipedia.org/wiki/Tel_Hamdoun' };
const KP = { title: 'Kültür Portalı: Toprakkale Kalesi', url: 'https://kulturportali.gov.tr/turkiye/osmaniye/kulturenvanteri/toprakkale-kales' };
const KTB = { title: 'Osmaniye İl Kültür ve Turizm Müdürlüğü: Kaleler', url: 'https://osmaniye.ktb.gov.tr/TR-60829/kaleler.html' };

const yer: Yer = {
  id: 'toprakkale',
  ad: 'Toprakkale',
  accent: '#4f4a52',
  arka: '#e6e7e2',
  bas: { yaw: -1.35, pitch: 0.12 },
  foto: {},
  duraklar: [
    { id: 'tepe', name: 'Çamlı tepe', kicker: 'Ovanın ortasında bir yükselti', at: [-100, -60.4], reach: 7, mark: [-94, 2.4, -58], source: KP, text: 'Kale, yolların kesiştiği yerde ovadan yükselen bir tepenin üstünde. Tepe yaklaşık 75 metre yüksekliğinde. Burada hem tepe hem yol kısaltıldı.' },
    { id: 'yamac', name: 'Yamaç yolu', kicker: 'Kavşağa yukarıdan bakış', at: [-60, 29.3], reach: 7, mark: [-64, 15.4, 33], source: WIK, text: 'Adana, Hatay ve Gaziantep yolları burada kesişir. Kalenin değeri de bu kavşağı gözetlemesinden gelir. Aşağıdaki tarlalar ve yollar temsilîdir.' },
    { id: 'dissur', name: 'Dış sur', kicker: 'Önce ikinci duvarı geç', at: [2, 14.4], reach: 7, mark: [2, 33.4, 11.4], source: WIK, text: 'Kalenin güney ve doğu yanını ikinci bir sur çevirir. İki duvarın arasında kalan dar alan, içeri girmek isteyeni yavaşlatırdı. Kapının yeri burada temsilîdir.' },
    { id: 'ickapi', name: 'İç kapı', kicker: 'İki yuvarlak burcun arası', at: [13, 3.4], reach: 6, mark: [14, 34, -3.6], source: KP, text: 'Kale kara bazalt taşından, dikdörtgene yakın planlı. Gerçeği yaklaşık 150 × 105 metre, buradaki daha küçük. Duvarları yuvarlak burçlar güçlendirir. Kaynaklar burç sayısını 10 ya da 12 verir; burada 10 burç var.' },
    { id: 'avlu', name: 'İç avlu', kicker: 'El değiştiren kale', at: [5, -40], reach: 7, mark: [2, 34, -46], source: WIK, text: 'Ortaçağ kaynaklarında buranın adı Tell Hamdun olarak geçer. Kale Abbasi, Bizans, Ermeni ve Memlük dönemlerini gördü. Avludaki temel kalıntılarının yeri burada temsilîdir.' },
    { id: 'sarnic', name: 'Sarnıç', kicker: 'Tepede su saklamak', at: [12, -23.4], reach: 6, mark: [8.6, 33.2, -27], source: KTB, text: 'Tepede akan su yok. Kaledekiler yağmur suyunu iki sarnıçta biriktirirdi. Açık havuz gibi duran bu sarnıcın biçimi ve ölçüsü temsilîdir.' },
    { id: 'kuzey', name: 'Kuzey salonu', kicker: 'Tonozun altında', at: [0, -68.8], reach: 7, mark: [-3, 33.8, -72.4], source: WIK, text: 'Kuzey duvarının içinde uzun, tonozlu bir salon var. Duvardaki nişlerin sonunda dar yarıklar bulunur. Okçular dışarıyı buradan gözetlerdi. Üst kattaki pencere sırası fotoğraflara bakılarak yapıldı.' },
    { id: 'bati', name: 'Batı salonu', kicker: 'Avluya açılan kapılar', at: [-23.6, -38], reach: 7, mark: [-26.4, 33.6, -36], source: WIK, text: 'Batı duvarı boyunca ikinci bir tonozlu salon uzanır. Bir yanı avluya, öbür yanı ok yarıklarına bakar. Kapı sayısı ve tonozdaki çöken yer burada temsilîdir.' },
    { id: 'seyir', name: 'Doğu yakası', kicker: 'Duvar diplerinde bir yürüyüş', at: [38, -70], reach: 7, mark: [41, 32, -72], source: KP, text: 'İç kale solunda, dış sur sağında. Taşlar iri ve düzgün kesilmiş. Kale bugün ayakta ama üst bölümlerinin çoğu yıkık. Duvarların kırık kenarları burada temsilîdir.' },
  ],
  giris: { kicker: 'Osmaniye · Toprakkale', title: 'Toprakkale', intro: 'Çamların arasından tepeye çık, iki suru geç ve kara taşlı kaleyi içinden gör.', note: 'Planın ana düzeni yayınlardan. Kale ve tepe gerçeğinden küçük yapıldı.', cta: 'Tepeye çık' },
  gorev: 'Toprakkale’nin dokuz durağını gör',
  son: { title: 'Kavşağın kara kalesi', text: 'Tepeden tonozlu salonlara kadar Toprakkale’yi gezdin.', kal: 'Kalede kal' },
  hava: { sis: '#dde5e4', yakin: 320, uzak: 3400, pozlama: 1.06 },
  ufuk: { sirt: [[3100, 300, '#97a79f'], [3400, 520, '#b4c0bd']], taban: -120 },
  insan: [2, 3],
  ses: { freq: 320, gain: 0.12 },
};
export default yer;
