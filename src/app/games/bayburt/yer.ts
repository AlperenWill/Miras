/** Bayburt Kalesi: metin ve görünüm. Model: scripts/blender/yerler/bayburt.py */
import { PHOTOS } from './photos';
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'TDV İslâm Ansiklopedisi: Bayburt Kalesi', url: 'https://islamansiklopedisi.org.tr/bayburt-kalesi' };
const K2 = { title: 'Wikipedia: Bayburt Castle', url: 'https://en.wikipedia.org/wiki/Bayburt_Castle' };
const K3 = { title: 'Halk TV: Bayburt Kalesi kazıları', url: 'https://halktv.com.tr/turkiye/turkiyenin-en-buyuk-3-kalesindeki-kazilar-ortaya-cikardi-tarihi-5-bin-yil-geriye-gidiyor-1045264h' };
const K4 = { title: 'Doğu Karadeniz Kültür Envanteri: Bayburt Kalesi', url: 'https://karadeniz.gov.tr/bayburt-kalesi/' };
const K5 = { title: 'Hürriyet Daily News: Bayburt Castle, a key point on historic Silk Road', url: 'https://www.hurriyetdailynews.com/bayburt-castle-a-key-point-on-historic-silk-road-224979' };
const K6 = { title: 'Türkiye Turizm Ansiklopedisi: Bayburt Kalesi', url: 'http://turkiyeturizmansiklopedisi.com/bayburt-kalesi--11548' };

const yer: Yer = {
  id: 'bayburt', ad: 'Bayburt Kalesi', accent: '#8a6a3c', arka: '#ebe1cc',
  bas: { yaw: 0.92, pitch: 0.12 }, foto: PHOTOS,
  duraklar: [
    { id: 'kapi', name: 'Kale kapısı', kicker: 'Giriş', at: [34, 13.6], reach: 6, mark: [36, 44.5, 6], source: K1, text: "Yol, Çoruh vadisinden kıvrılarak kale kapısına çıkar. Kapı üzerindeki bir yazıttan kalenin 1550'de onarıldığı anlaşılır. Kalenin ilk kez ne zaman ve kim tarafından yapıldığı bilinmez; Bizans tarihçisi Prokopios, İmparator Iustinianus döneminde tahkim edildiğini yazar." },
    { id: 'burc', name: 'Burçlar', kicker: 'Sur', at: [26, -14], reach: 6, mark: [41, 44, -1], source: K2, text: "Surlar yarım yuvarlak, dörtgen ve üçgen burçlarla güçlendirilmiştir; kayalığın eğimine göre destek duvarlarıyla desteklenir. Basında surların yaklaşık 3 km uzunluğa ve yer yer 30 m yüksekliğe ulaştığı, kalenin 150 bin metrekarelik alanıyla Türkiye'nin en büyük kalelerinden biri olduğu aktarılır." },
    { id: 'kazi', name: 'Kazı alanı', kicker: 'Kazı', at: [19.5, -28.4], reach: 4, mark: [24, 40.6, -26.5], source: K3, text: "Kalede süren arkeolojik kazılarda MÖ 3000'lere uzanan seramik parçaları ve 1828 Osmanlı-Rus Savaşı'na ait yangın izleri bulundu. Ruslar 1828'de kaleyi büyük ölçüde tahrip etmişti; bugün kazı ve restorasyon çalışmaları sürüyor." },
    { id: 'kilise', name: 'Kilise, sonra cami', kicker: 'Kalenin içi', at: [27, -44], reach: 5, mark: [30, 42.5, -46], source: K4, text: 'Kalenin içinde bir kilise kalıntısı var. Kültür envanterine göre yapı geç dönemde cami olarak kullanıldı ve büyük oranda yıkıldı. Doğu ucundaki yarım daire bölüm apsistir. (Planı ve duvar yükseklikleri temsilîdir.)' },
    { id: 'coruh', name: "Çoruh'a bakış", kicker: 'Manzara', at: [5, -69.2], y: 41.6, reach: 5, mark: [5, 2.5, -132], source: K5, text: "Kale, Çoruh'un yukarı havzasında, nehrin üç yandan çevirdiği sarp ve kayalık bir tepenin üstüne kurulmuştur. Bu doğal savunma kaleyi kuşatmalara karşı güçlü kılıyordu." },
    { id: 'sarnic', name: 'Sarnıç', kicker: 'Kuşatma suyu', at: [-10, -40.4], y: 36.92, reach: 4, mark: [-10, 36.8, -46], source: K6, text: 'Kaynaklar kalede iki su sarnıcı sayar. Yağmur suyu burada toplanır, kuşatma sırasında kaledekiler bu suyu içerdi. Evliya Çelebi 17. yüzyılda kalenin içinde yaklaşık 300 ev olduğunu yazar. (Sarnıcın yeri ve biçimi temsilîdir.)' },
    { id: 'kitabe', name: 'Selçuklu tahkimatı', kicker: 'Kitabe', at: [-30, -14], reach: 4, mark: [-34, 45.4, -14], source: K1, text: "Bayburt bir süre Saltuklu Beyliği'nin yönetiminde kaldı; Selçuklular 1202'de Saltukluları ortadan kaldırınca kente hâkim oldular. Surlardaki yazıtlara göre kaleyi en kapsamlı biçimde Mugisüddin Tuğrul Şah 1200–1230 yılları arasında tahkim ettirdi. Kaynaklar onarımın tarih ve yaptıran ayrıntısında ayrılır." },
    { id: 'ickale', name: 'İç kale', kicker: 'En yüksek yer', at: [-41, -27], reach: 5, mark: [-53, 50, -36], source: K6, text: 'Kalenin en korunaklı bölümü. Dış surlar düşse bile savunma burada sürerdi. Kale, Dede Korkut Kitabı’ndaki “Bamsı Beyrek” anlatısında adı geçen kalelerden biri sayılır. (Burçların sayısı ve biçimi temsilîdir.)' },
    { id: 'ipekyolu', name: 'İpek Yolu üzerinde', kicker: 'Ticaret', at: [-34, -5], reach: 5, mark: [-36, 45, 4], source: K5, text: "Bayburt, Trabzon'dan Erzurum ve İran'a uzanan tarihî ticaret yolunun üzerindeydi; kale bu yolun önemli duraklarından biriydi. Seyyah Marco Polo'nun da Bayburt'tan geçtiği anlatılır." },
  ],
  giris: { kicker: 'Bayburt', title: 'Bayburt Kalesi', intro: 'Yokuşu tırman, kapıdan gir, surların içindeki kalıntıları ve iç kaleyi gez.', note: 'Tarih bilgisi kaynaklardan alındı. Kale gerçekte çok daha büyüktür; sur çizgisi, burçlar ve içerideki yapılar temsilîdir.', cta: 'Kaleye tırman' },
  gorev: 'Kalenin dokuz durağını gör', son: { title: 'Burçların üstünde', text: 'Aşağıda Çoruh kıvrılıyor, şehir uyanıyor. Bu tepe üç bin yıldır gözcülük ediyor.', kal: 'Kalede kal' },
  hava: { sis: '#e2ded0', yakin: 190, uzak: 2100, pozlama: 1.05 },
  ufuk: { sirt: [[2200, 240, '#a59a80']], taban: -4 },
  insan: [4, 5], ses: { freq: 240, gain: 0.06 },
};
export default yer;
