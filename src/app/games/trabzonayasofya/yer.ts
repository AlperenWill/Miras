/** Trabzon Ayasofya: metin ve görünüm. Model: scripts/blender/yerler/trabzon_ayasofya.py */
import { PHOTOS } from './photos';
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'TDV İslâm Ansiklopedisi: Ayasofya Camii (Trabzon)', url: 'https://islamansiklopedisi.org.tr/ayasofya-camii--trabzon' };
const K2 = { title: 'World4: Hagia Sophia Trebizond', url: 'https://world4.eu/hagia-sophia-trebizond/' };
const K3 = { title: 'History Hit: Hagia Sophia, Trabzon', url: 'https://www.historyhit.com/locations/hagia-sophia-trabzon/' };
const K4 = { title: 'Wikipedia: Hagia Sophia, Trabzon', url: 'https://en.wikipedia.org/wiki/Hagia_Sophia,_Trabzon' };
const K5 = { title: 'Ancient History Sites: Hagia Sophia, Trabzon', url: 'https://www.ancient-history-sites.com/sites/hagia-sophia-2/' };

const yer: Yer = {
  id: 'trabzon-ayasofya', ad: 'Trabzon Ayasofya', accent: '#2f5a4e', arka: '#e9e6dc',
  bas: { yaw: 0.16, pitch: 0.06 }, foto: PHOTOS,
  duraklar: [
    { id: 'komnenos', name: 'Komnenosların kilisesi', kicker: 'Tarih', at: [4, 25], y: 0, reach: 6, mark: [2, 3.2, 20.5], source: K1, text: "Trabzon İmparatorluğu'nu yöneten Komnenos hanedanı döneminde yapıldı. Yaptıranın I. Manuel Komnenos (1238–1263) olduğu kabul edilir; yapım tarihi 1245–1255 yılları arasına tahmin edilir." },
    { id: 'kule', name: 'Çan kulesi', kicker: 'Kule', at: [-5, 44], y: 0, reach: 6, mark: [-5, 3.2, 39.2], source: K1, text: 'Kilisenin batısındaki çan kulesi, süslemelerindeki bir yazıya göre 1443 tarihlidir. İç duvarları resimlidir; Osmanlı döneminde minare olarak kullanılmıştır.' },
    { id: 'friz', name: 'Âdem ile Havva frizi', kicker: 'Kabartma', at: [14.5, 0], y: 0.6, reach: 5, mark: [12.0, 5.2, 0], source: K2, text: "Kabartma süslemenin en zengini güney sundurmasındadır. Giriş kemerinin alnında yatay bir friz, Âdem ile Havva'nın öyküsünden yedi sahneyi sağdan sola anlatır. (Oyundaki kabartma temsilîdir.)" },
    { id: 'narteks', name: 'Narteks', kicker: 'Ön bölüm', at: [0, 8.2], y: 0.6, reach: 2.6, mark: [2.9, 2.6, 8.2], source: K1, text: 'Kiliseye doğrudan girilmez; önce bu dar ön bölümden geçilir. Tavandaki her resim başka bir öykü anlatır. Buradaki resimler başka Bizans kiliselerinin taramalarından alındı, Trabzon’dakilerin kopyası değildir.' },
    { id: 'fresk', name: 'Kubbenin altında', kicker: 'Freskler', at: [0, 1.5], y: 0.6, reach: 2.6, mark: [0, 2.6, 0], source: K3, text: 'Dört sütun, yüksek bir kasnağı ve kubbeyi taşır. Fresklerin üstü Osmanlı döneminde örtülmüş, 20. yüzyılda yeniden açılmıştır. Bugün kalanların, ilk süslemenin yaklaşık altıda biri olduğu düşünülür. Görüntüler temsilîdir.' },
    { id: 'donusum', name: 'Kilise, cami, müze', kicker: 'Dönüşüm', at: [0, -4.2], y: 0.6, reach: 2.6, mark: [0, 2.6, -7.2], source: K4, text: "Yapı 1957'de yeniden ibadete açıldı; 1958'de fresklerin ortaya çıkarılması için kapatıldı ve 1964'te müze oldu. 2013'te yeniden camiye dönüştürüldü; bu karara karşı yerel mimarlar dava açtı." },
    { id: 'kartal', name: 'Apsisteki kartal', kicker: 'Kabartma', at: [0, -15.6], y: 0, reach: 4, mark: [0, 5.2, -11.6], source: K5, text: 'Üç sundurmanın dışındaki az sayıdaki kabartmadan biri, ana apsisin dış yüzündeki kartaldır.' },
    { id: 'deniz', name: "Karadeniz'e bakan tepe", kicker: 'Manzara', at: [-21, -4], y: 0, reach: 6, mark: [-27, 2.4, -4], source: K3, text: 'Kilise, Trabzon şehir merkezinin yaklaşık 3 km batısında, Karadeniz’e bakan alçak bir tepenin üzerindedir. Denizden gelen gemiler onu uzaktan görürdü.' },
  ],
  giris: { kicker: 'Trabzon · 13. yüzyıl', title: 'Trabzon Ayasofya', intro: 'Deniz kıyısındaki bahçeden başla. Taş kabartmaları bul, sonra narteksten geçip kubbenin altına gir.', note: 'Yapı ve bahçe Blender’da kuruldu. Plan gerçeğe uyar; ölçülerin bir bölümü yaklaşıktır, freskler temsilîdir. Fresk dokusu JaminWolfe ve andrea.notarstefano’nun Ihlara ve Göreme taramalarından kesildi (CC BY 4.0); bu yapının kendi resimleri değildir.', cta: 'Bahçeye gir' },
  gorev: 'Kilisenin izlerini bul', son: { title: 'Ayasofya’yı gezdin', text: 'Güney kapısındaki frizden kubbenin altına: denize bakan bu yapı kilise, cami ve müze oldu.', kal: 'Bahçede gezmeye devam et' },
  hava: { sis: '#dbe6ee', yakin: 150, uzak: 1700, pozlama: 1 },
  ufuk: { sirt: [[2300, 420, '#8ea3a6'], [1600, 230, '#7d9583']], taban: -26, deniz: [[3.0, 6.4]] },
  insan: [5, 8], ses: { freq: 420, gain: 0.05 },
};
export default yer;
