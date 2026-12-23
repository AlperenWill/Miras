/** Çatalhöyük: metin ve görünüm. Model: scripts/blender/yerler/catalhoyuk.py */
import type { Yer } from '../shared/yer/tur';
import { yapboz } from '../shared/yer/yapboz';

const MIMARI = { title: 'Çatalhöyük Araştırma Projesi: Mimari', url: 'https://www.catalhoyuk.com/tr/sit/mimari' };
const PORTAL = { title: 'Kültür Portalı: Çatalhöyük Neolitik Kenti', url: 'https://www.kulturportali.gov.tr/portal/catalhoyukneolitikkenti' };
const UNESCO = { title: 'UNESCO: Neolithic Site of Çatalhöyük', url: 'https://whc.unesco.org/en/list/1405/' };

const yer: Yer = {
  id: 'catalhoyuk', ad: 'Çatalhöyük', accent: '#a04a2c', arka: '#efe3cf',
  bas: { yaw: -0.12, pitch: 0.08 }, foto: {},
  duraklar: [
    { id: 'hoyuk', name: 'Höyüğün eteği', kicker: '9 bin yıl önce, Konya Ovası', at: [-2, 27], reach: 5, mark: [-2, 2, 25], source: UNESCO, text: 'Evler yıkılınca yerine yenisi yapıldı. Bin yıldan uzun süre böyle devam edince yerleşim yükselip bir tepeye dönüştü; bu tepelere höyük denir. Doğu Höyük’te MÖ 7400–6200 arasına tarihlenen 18 yerleşim katmanı var.' },
    { id: 'dam', name: 'Damlar', kicker: 'Sokak yok, çatıdan yürünür', at: [1, 1.9], y: 4.8, reach: 4, mark: [2.4, 6.0, 1.9], source: MIMARI, text: 'Evler birbirine o kadar yakın ki aralarında sokak kalmamış. İnsanlar damların üstünde dolaşır, evlerine tavandaki delikten tahta merdivenle inerdi. Yemek, iş ve sohbetin bir kısmı da burada geçerdi.' },
    { id: 'ev', name: 'Bir evin içi', kicker: 'Merdivenin altında ocak', at: [1.3, 8.7], y: 0.9, reach: 2.8, mark: [1.3, 2.6, 6.9], source: MIMARI, text: 'Ocak merdivenin altındaydı; duman da insanların girdiği delikten çıkardı. Duvarlar ve yer beyaz sıvayla kaplanır, sık sık yenilenirdi. Yüksek bölümler yatmak ve oturmak içindi.' },
    { id: 'depo', name: 'Kiler', kicker: 'Alçak geçidin arkası', at: [4.8, 7.8], y: 0.9, reach: 1.8, mark: [5.7, 2.2, 7.8], source: MIMARI, text: 'Ana odaya bağlı yan odalar depo olarak kullanılırdı. Tahıl ve bakliyat kil bölmelerde saklanırdı. Buradaki insanlar hem tarım yapıyor hem hayvan güdüyor hem de avlanıyordu.' },
    { id: 'av', name: 'Boğa başlı ev', kicker: 'Duvarda bir av sahnesi', at: [-5.2, -11.6], y: 1.7, reach: 2.8, mark: [-5.2, 3.6, -13.4], source: PORTAL, etkinlik: yapboz({ resim: 'catalhoyuk/av.webp', kol: 6, sat: 2, oran: 3, soru: 'Duvar resmini onar: iki parçaya sırayla dokun, yer değiştirsinler', son: 'Av sahnesi tamam' }), text: 'Bazı evlerin duvarlarında boğa başları, boynuzlar ve av resimleri bulundu. Resimlerin varlığı kesin; ne anlattıkları ise tartışmalı. Buradaki resim buluntulardan esinlenen bir çizimdir, tek bir özgün resmin kopyası değildir.' },
    { id: 'gomu', name: 'Yerin altındaki aile', kicker: 'Ölüler evin içine gömülürdü', at: [7.3, -4.8], y: 2.1, reach: 2.8, mark: [5.9, 3, -5.6], source: MIMARI, text: 'Ölen kişi, dizleri karnına çekilmiş hâlde yatma platformunun altına gömülürdü. Üstü kapatılır, ev kullanılmaya devam ederdi. Duvardaki resim bir dağ ile ev kümesini andırır; bazı araştırmacılar bunu Hasan Dağı ve köy olarak yorumlar.' },
    { id: 'ova', name: 'Ovaya bakış', kicker: 'Köyün öteki ucu', at: [1, -18.6], y: 4, reach: 3.6, mark: [1, 5.2, -25], source: UNESCO, text: 'Yerleşim iki höyükten oluşur ve ovadan yaklaşık 20 metre yükselir. Saray, tapınak ya da büyük bir yönetici evi bulunmadı; evler birbirine benzer. UNESCO Dünya Mirası Listesi’ne 2012’de girdi.' },
  ],
  giris: { kicker: 'Konya · Çumra · MÖ 7400–6200', title: 'Çatalhöyük', intro: 'Sokağı olmayan bir köy. Ahşap merdivenden dama çık, damların üstünde yürü, deliklerden evlere in.', note: 'Bu, kazılmış hâlin değil yaşayan köyün canlandırmasıdır. Ev düzeni kazı projesinin anlatımına göre kuruldu; evlerin dizilişi, eşyalar ve duvar resimleri temsilîdir.', cta: 'Köye gir' },
  gorev: 'Damlardan evlere in', son: { title: 'Köyü tanıdın', text: 'Ocak, kiler, yatak, mezar: hepsi aynı evin içinde. Dokuz bin yıl önce insanlar ilk kez bu kadar kalabalık yan yana yaşamayı deniyordu.', kal: 'Damlarda gezmeye devam et' },
  hava: { sis: '#ece2cf', yakin: 160, uzak: 2200, pozlama: 1 },
  ufuk: { sirt: [[2900, 330, '#b9b3a6'], [2200, 110, '#b5aa8c']], taban: -10 },
  insan: [3, 4], ses: { freq: 420, gain: 0.05 },
};
export default yer;
