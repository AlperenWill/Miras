/** Amasya: metin ve görünüm. Model: scripts/blender/yerler/amasya.py */
import { PHOTOS } from './photos';
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'GoTürkiye: Amasya', url: 'https://goturkiye.com/amasya/see' };
const K2 = { title: 'Amasya İl Kültür ve Turizm Müdürlüğü: Hazeranlar Konağı Etnografya Müzesi', url: 'https://amasya.ktb.gov.tr/EN-259003/hazeranlar-mansion-ethnography-museum.html' };
const K3 = { title: 'Wikipedia: Tombs of the kings of Pontus', url: 'https://en.wikipedia.org/wiki/Tombs_of_the_kings_of_Pontus' };
const K4 = { title: 'Kültür Envanteri: Harşena Dağı ve Pontus Kralları Kaya Mezarları', url: 'https://kulturenvanteri.com/en/yer/amasya-pontus-kral-mezarlari/' };
const K5 = { title: 'Küre Ansiklopedisi: Kral Kaya Mezarları', url: 'https://kureansiklopedi.com/tr/detay/kral-kaya-mezarlari-2' };
const K6 = { title: 'Lonely Planet: Tombeaux des rois du Pont', url: 'https://www.lonelyplanet.fr/poi/tombeaux-des-rois-du-pont' };
const K7 = { title: "Amasya İl Kültür ve Turizm Müdürlüğü: The Kings' Rock Tombs", url: 'https://amasya.ktb.gov.tr/EN-262598/the-kings39-rock-tombs.html' };

const yer: Yer = {
  id: 'amasya', ad: 'Amasya', accent: '#9a5b2e', arka: '#ece4d4',
  bas: { yaw: 0.12, pitch: 0.1 }, foto: PHOTOS,
  duraklar: [
    { id: 'yaliboyu', name: 'Yalıboyu evleri', kicker: 'Kıyı', at: [-8, 15], y: 0, reach: 5, mark: [-12, 4.4, -12], source: K1, text: 'Yeşilırmak kıyısına dizilen evler geç Osmanlı dönemi sivil mimarisinin örnekleridir. İki ya da üç katlıdır; taş ve ahşapla yapılmıştır. Arkalarındaki sarp kayalıkla birlikte kentin bilinen görüntüsünü oluşturur. (Evlerin sayısı ve renkleri temsilîdir.)' },
    { id: 'kopru', name: 'Taş köprü', kicker: 'Yeşilırmak', at: [-26, 2], y: 1.6, reach: 5, mark: [-23.6, 2.6, -2], source: K1, text: 'Nehir kenti ikiye böler: bir yanda bugünkü çarşı, öbür yanda eski evler ve dağ. Köprüden bakınca evlerin eski sur duvarının üstüne oturduğu görülür. (Köprünün biçimi temsilîdir.)' },
    { id: 'hazeranlar', name: 'Hazeranlar Konağı', kicker: 'Konak', at: [12, -16.5], y: 1, reach: 5, mark: [8.2, 2.4, -14.6], source: K2, text: "Konağın 1865'te yapıldığı yazılır (bir kaynak 20. yüzyıl başı der). Nehre bakan güney cephesinde tam bir simetri vardır. Bugün etnografya müzesidir. (Oyundaki görünüşü temsilîdir.)" },
    { id: 'harsena', name: 'Harşena Dağı', kicker: 'Dağ', at: [14, -44.3], y: 11.3, reach: 5, mark: [6.2, 14.6, -45.4], source: K3, text: "Mezarlara kayaya oyulmuş yollar ve merdivenlerle çıkılır. Alan 2015'te UNESCO Dünya Mirası Geçici Listesi'ne alındı. (Merdivenin biçimi ve terasın yüksekliği temsilîdir; gerçekte mezarlar nehirden yaklaşık 100 m yukarıdadır.)" },
    { id: 'pontus', name: 'Pontus kralları', kicker: 'Mezarlar', at: [-18, -57], y: 20, reach: 5, mark: [-23.5, 24, -62.4], source: K4, text: "Harşena Dağı'nın güney yamacındaki mezarlar Pontus Krallığı'nın krallarına aittir. Vadide irili ufaklı 21 mezar olduğu bilinir; bunlardan yalnızca birkaçı günümüze ulaşmıştır. Burada beş kralın mezarı olduğu yazılır." },
    { id: 'galeri', name: 'Ters U galeri', kicker: 'Yapım', at: [-12, -69.45], y: 20, reach: 4, mark: [-15.6, 22.6, -69], source: K5, text: 'Mezar blokları, çevrelerine oyulan ters U biçimli bir galeriyle ana kayadan ayrılmıştır. Galeriye girip bloğun arkasından dolaşabilirsin.' },
    { id: 'tunel', name: 'Kaya tüneli', kicker: 'Geçit', at: [13, -58.3], y: 20, reach: 5, mark: [16, 21.7, -58.3], source: K6, text: 'Kayaya oyulmuş bir tünel iki mezara daha ulaşır. (Tünelin uzunluğu ve biçimi temsilîdir.)' },
    { id: 'buyuk', name: 'Büyük Kral Mezarı', kicker: 'En büyüğü', at: [27, -56.5], y: 20, reach: 6, mark: [29, 27, -62], source: K7, text: 'Kaynaklarda en büyük mezarın 15 m yüksekliğinde, 8 m genişliğinde ve 6 m derinliğinde olduğu yazılır. (Kimin için yapıldığı kaynaklarda farklı verilir.)' },
  ],
  giris: { kicker: 'Amasya · Yeşilırmak', title: 'Amasya', intro: 'Köprüden geç, eski evlerin arasından dağa tırman. Kayadan ayrılmış kral mezarlarına ve tünele ulaş.', note: 'Gerçekte mezarlar nehirden yaklaşık 100 m yukarıdadır; burada yol kısaltıldı. Evlerin sayısı, konağın içi ve köprü temsilîdir. Fotoğraflardan ve yayımlanmış ölçülerden modellendi.', cta: 'Kıyıdan başla' },
  gorev: 'Nehirden dağa çık', son: { title: 'Kral mezarlarına ulaştın', text: 'Aşağıda nehir ve ahşap evler, yukarıda 2.000 yıldan eski mezarlar. Amasya ikisini aynı kayaya yaslar.', kal: 'Manzaraya bakmaya devam et' },
  hava: { sis: '#dbe2e2', yakin: 170, uzak: 1700, pozlama: 1 },
  ufuk: { sirt: [[2200, 330, '#97a19c'], [1500, 200, '#87927e']], taban: -10 },
  insan: [6, 10], ses: { freq: 320, gain: 0.05 },
};
export default yer;
