/** Mama Hatun Kümbeti: metin ve görünüm. Model: scripts/blender/yerler/mama_hatun.py */
import type { Yer } from '../shared/yer/tur';

const TDV = { title: 'TDV İslâm Ansiklopedisi: Mama Hatun Külliyesi', url: 'https://islamansiklopedisi.org.tr/mama-hatun-kulliyesi' };
const YET = { title: 'Suut Kemal Yetkin: Mama Hatun Türbesi', url: 'https://isamveri.org/pdfdrg/D00148/1956_1/1956_1_YETKINSK.pdf' };
const KER = { title: 'Sanatın Yolculuğu: Mama Hatun Kervansarayı', url: 'https://sanatinyolculugu.com/tercan-mama-hatun-kervansarayi' };

const yer: Yer = {
  id: 'mama-hatun',
  ad: 'Mama Hatun Kümbeti',
  accent: '#a87b42',
  arka: '#f4ecdd',
  bas: { yaw: -0.72, pitch: 0.06 },
  foto: {},
  duraklar: [
    { id: 'tackapi', name: 'Taç kapı', kicker: 'Mama Hatun kimdi?', at: [-8.3, 8.9], y: 0, reach: 4, mark: [-6.6, 3, 7], source: TDV, text: 'Mama Hatun, Saltuklu hükümdarı II. İzzeddin Saltuk’un kızıydı. 1191’de beyliğin başındaydı. Türbesinin kapısı bezemeli ve yaklaşık 7 metre yüksek; yapıyı Ahlatlı usta Ebü’n-Nemâ yaptı.' },
    { id: 'halka', name: 'Halka duvar', kicker: 'Eşi az bulunan plan', at: [-5.6, -0.8], y: 0, reach: 3.4, mark: [-6.9, 0.8, -0.9], source: YET, text: 'Türbeyi yuvarlak bir duvar çevreler. İçinde on bir büyük niş var; altısında sanduka, yani mezarı gösteren taş duruyor. Duvar 2,5 metre kalınlığında.' },
    { id: 'govde', name: 'Dilimli kümbet', kicker: 'Sekiz yuvarlak dilim', at: [-2.2, 5.4], y: 0, reach: 3.2, mark: [-1.2, 3, 3.6], source: TDV, text: 'Ortadaki kuleye kümbet denir. Gövdesi düz değil, dışa taşan sekiz dilimden oluşur; külah da bu dilimleri izler. Işık döndükçe her dilim ayrı gölge düşürür.' },
    { id: 'kumbetici', name: 'Üst oda', kicker: 'Yedi basamak yukarıda', at: [0, 0.2], y: 1.6, reach: 3, mark: [0, 3.2, -1.4], source: YET, text: 'Kümbetin üst odasına yedi basamakla çıkılır. Asıl mezar burada değil, altındaki küçük odadadır. Üst oda ziyaret ve dua içindi.' },
    { id: 'mezar', name: 'Mezar odası', kicker: 'Yerin altındaki kat', at: [0, 0.8], y: -1.1, reach: 3, mark: [0, -0.4, -1], source: YET, text: 'Dört basamakla inilen kare odanın tavanı çapraz tonozludur: iki kemerli örtü birbirini keser. Mama Hatun’un ölüm yılı ve türbenin kesin yapım tarihi bilinmiyor.' },
    { id: 'duvarustu', name: 'Duvarın üstü', kicker: '17 basamak', at: [6.3, 3], y: 4.6, reach: 4, mark: [2.6, 6.2, 1.2], source: YET, text: 'Merdiven duvarın içinden geçer ve 4,60 metre yukarıya çıkar. Kümbetin dilimlerini ve külahını en iyi buradan görürsün.' },
    { id: 'hankapi', name: 'Kervansaray', kicker: 'Yolcular için', at: [-29, 58], y: -3.2, reach: 7, mark: [-35, -1, 58], source: TDV, text: 'Mama Hatun’un adını taşıyan kervansaray 13. yüzyılın başına tarihlenir. Bir kenarı yaklaşık 51 metre. Çatıdaki bacalar ve bugünkü görünüşün bir bölümü sonraki onarımlardan.' },
    { id: 'avlu', name: 'Kervansarayın avlusu', kicker: 'Üç eyvan, iki uzun ahır', at: [-60.5, 58], y: -3.2, reach: 6, mark: [-68, -1, 58], source: KER, text: 'Önü açık, üstü kemerli bölümlere eyvan denir; avlunun batısında üç tane var. İki yandaki uzun salonlar ahırdı: yolcu odada, hayvanlar burada gecelerdi.' },
  ],
  giris: { kicker: 'Erzincan · Tercan', title: 'Mama Hatun Kümbeti', intro: 'Halka duvarın içindeki dilimli türbe ve yanındaki büyük kervansaray.', note: 'Ölçüler ve planlar yayınlardan alındı. Kapı bezemesi sadeleştirildi, yazıları işlenmedi. Merdivenin duvar içindeki yolu, kervansarayın yükseklikleri, hamam, cami ve çevre temsilîdir.', cta: 'Kapıya git' },
  gorev: 'Külliyenin sekiz durağını gör',
  son: { title: 'Bir kadın hükümdarın izi', text: 'Halka duvarı, türbeyi, mezar odasını ve kervansarayı gezdin.', kal: 'Külliyede kal' },
  hava: { sis: '#e8ebea', yakin: 170, uzak: 2200, pozlama: 1.05 },
  ufuk: { sirt: [[2500, 260, '#aeab97'], [2900, 460, '#bfc6c4']], taban: -80 },
  insan: [3, 6],
  ses: { freq: 330, gain: 0.1 },
};

export default yer;
