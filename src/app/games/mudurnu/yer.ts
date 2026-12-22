/** Mudurnu: metin ve görünüm. Model: scripts/blender/yerler/mudurnu.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: "TRT Haber: Mudurnu'da hedef UNESCO Dünya Mirası Listesi", url: 'https://www.trthaber.com/haber/yasam/mudurnuda-hedef-unesco-dunya-mirasi-listesi-377611.html' };
const K2 = { title: 'UNESCO Geçici Listesi: Mudurnu', url: 'https://whc.unesco.org/en/tentativelists/6038/' };
const K3 = { title: 'UNESCO Geçici Liste: Historic Guild Town of Mudurnu', url: 'https://whc.unesco.org/fr/listesindicatives/6038/' };
const K4 = { title: 'Mudurnu Belediyesi: tarihi eserler', url: 'https://mudurnu.bel.tr/mudurnu/tarihi-eserler' };
const K5 = { title: 'Küre Ansiklopedisi: Yıldırım Bayezid Külliyesi', url: 'https://kureansiklopedi.com/tr/detay/yildirim-bayezid-kulliyesi' };

const yer: Yer = {
  id: 'mudurnu', ad: 'Mudurnu', accent: '#9a5a2c', arka: '#e3ebe6',
  bas: { yaw: 0, pitch: 0.04 }, foto: {},
  duraklar: [
    { id: 'ahi', name: 'Tarihi Ahi kenti', kicker: 'UNESCO', at: [9.4, 17.6], reach: 5, mark: [12, 2.4, 14], source: K1, text: "Mudurnu 2015'te \"Tarihi Ahi Kenti Mudurnu\" adıyla UNESCO Dünya Mirası Geçici Listesi'ne alındı. Esnafı bir arada tutan Ahilik geleneği bu adayın temelidir." },
    { id: 'esnaf', name: 'Esnaf duası', kicker: 'Yaklaşık 700 yıl', at: [14.8, 8], reach: 5, mark: [18.2, 2.4, 4.6], source: K2, text: 'Ahi geleneğinde esnaf cuma namazından önce arastada toplanır, dükkânını kapamadan dua ederdi. UNESCO dosyası bu duanın yaklaşık 700 yıldır sürdüğünü yazar. (Dükkânların sırası temsilîdir.)' },
    { id: 'igne', name: 'İğneciler', kicker: 'Evliya Çelebi, 1650', at: [22.7, 7.0], reach: 3, mark: [22.7, 1.3, 3.7], source: K2, text: 'Evliya Çelebi’nin 1650’deki anlatımına göre kentte 1100 iğneci tezgâhı vardı. Mudurnu iğnesi Anadolu’ya, hatta Hindistan’a kadar giderdi. (Tezgâh ve aletler temsilîdir.)' },
    { id: 'ayna', name: 'Aynacı', kicker: 'Arasta', at: [31.8, 7.0], reach: 3, mark: [31.8, 1.6, 1.4], source: K2, text: 'Arasta aynı işi yapan dükkânların yan yana dizildiği çarşıdır. Mudurnu’da iğne kadar ayna işçiliği de anılır; demirciler ve bakırcılar bugün de çarşının parçası. (Dükkânın içi temsilîdir.)' },
    { id: 'konak', name: 'Ahşap konaklar', kicker: 'Kent dokusu', at: [58, 9], reach: 8, mark: [50, 6, 3], source: K3, text: "Çarşının çevresinde Batı Karadeniz'e özgü ahşap konaklar yer alır; bir kısmı bugün yeni işlevlerle kullanılır. (Konakların biçimi temsilîdir.)" },
    { id: 'saat', name: 'Saat kulesi', kicker: '1890, yeniden 1905', at: [9.6, -59.6], y: 13, reach: 6, mark: [7, 20, -63], source: K4, text: 'İlk kule 1890–91’de ahşap yapıldı, 1900’de yandı. 1905’te taştan yeniden kuruldu; saatini kentin bir demircisi yaptı. 3,80 × 3,80 metre taban üstünde 12 metre yükselir. İçinde 30 ahşap basamak ve yaklaşık 185 kilo bir çan var.' },
    { id: 'cami', name: 'Yıldırım Bayezid Camii', kicker: '14. yüzyıl sonu', at: [0, -8.6], y: 0.15, reach: 5, mark: [0, 3.4, -12.4], source: K5, text: 'Bayezid’in şehzadeliğinde yaptırdığı külliyenin camisi. Önünde üç bölümlü bir son cemaat yeri var; ortadaki kubbe yandakilerden küçük. Yapım yılı için kaynaklar 1374 ile 1382’yi anıyor.' },
    { id: 'kubbe', name: '19,65 metre tek kubbe', kicker: 'Direksiz iç mekân', at: [0, -23], y: 0.03, reach: 6, mark: [0, 8, -31], source: K5, text: 'Kubbenin çapı 19,65 metre ve ortada onu taşıyan tek bir direk yok. Yük köşelerdeki tromplara, oradan 1,60 metre kalınlığındaki duvarlara iner. O dönem için çok iddialı bir açıklık. (Yükseklik temsilîdir.)' },
    { id: 'hamam', name: 'Yıldırım Bayezid Hamamı', kicker: '1382', at: [-19.4, 8], y: 0.035, reach: 6, mark: [-22.6, 4.6, 8], source: K5, text: 'Hamamın mimarı Ömer bin İbrahim. Kadınlar ve erkekler için iki ayrı bölümü var; sen erkekler bölümünün kapısındasın. (Kapının süslemesi temsilîdir.)' },
    { id: 'soyunma', name: 'Soyunmalık', kicker: '20 metre kubbe', at: [-30.8, 8], y: 0.03, reach: 6, mark: [-35, 5, 8], source: K5, text: 'Kubbesi yaklaşık 20 metre: en az camininki kadar. Hamam yalnız yıkanılan yer değildi; düğün, bayram ve asker uğurlaması burada kutlanır, sedirlerde sohbet edilirdi. (Sedirlerin düzeni temsilîdir.)' },
    { id: 'gobek', name: 'Sıcaklık', kicker: 'Göbektaşı ve dört eyvan', at: [-35, -13.2], y: 0.03, reach: 5, mark: [-35, 1.0, -16.6], source: K5, text: 'Ortada alttan ısıtılan göbektaşı, çevresinde dört eyvan, köşelerde küçük halvet odaları. Işık kubbedeki yuvarlak camlardan, fil gözlerinden iner. (Ölçüler ve kurnaların yeri temsilîdir.)' },
  ],
  giris: { kicker: 'Bolu', title: 'Mudurnu', intro: 'Köprüden geç, arastayı gez, caminin ve hamamın içine gir, saat kulesine tırman.', note: 'Yapıların birbirine uzaklığı, dükkânlar, konaklar, yükseklikler ve vadi temsilîdir.', cta: 'Kente yürü' },
  gorev: 'Ahi kentinin izini sür', son: { title: 'Dua bitti, dükkân açık', text: 'Yedi yüz yıldır aynı çarşı, aynı dua. Kentin en eski sesi hâlâ çekiç.', kal: 'Mudurnu’da kal' },
  hava: { sis: '#dfe7e2', yakin: 180, uzak: 2300, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 420, '#7f9a80'], [1500, 260, '#6f8f6a']], taban: -8 },
  insan: [8, 5], ses: { freq: 320, gain: 0.09 },
};
export default yer;
