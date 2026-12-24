/** Santa Harabeleri: metin ve görünüm. Model: scripts/blender/yerler/santa.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kültür Varlıkları: Santa Harabeleri', url: 'https://kulturvarliklari.com.tr/en/yer/santa-harabeleri.html' };
const K2 = { title: 'En Son Haber: Santa Harabeleri', url: 'https://www.ensonhaber.com/gumushanedeki-santa-harabeleri-dogasi-ve-tarihiyle-gorenleri-buyuluyor-h1552571' };
const K3 = { title: 'CNN Türk: Santa Harabeleri kesin korunacak hassas alan olarak tescillendi', url: 'https://cnnturk.com/seyahat/santa-harabeleri-kesin-korunacak-hassas-alan-olarak-tescillendi-1577928' };
const K4 = { title: 'Gazete Vatan: Sisler arasındaki masal kent: Santa Harabeleri', url: 'https://www.gazetevatan.com/galeri/sisler-arasindaki-masal-kent-santa-harabeleri-ziyaretcilerini-buyuluyor-2391462' };

const yer: Yer = {
  id: 'santa', ad: 'Santa Harabeleri', accent: '#5b7a4a', arka: '#dfe6dc',
  bas: { yaw: 0.35, pitch: 0.0 }, foto: {},
  duraklar: [
    { id: 'kurulus', name: 'Maden köyü', kicker: '17. yüzyıl', at: [20.6, 76], reach: 6, mark: [14, 17, 62], source: K1, text: 'Santa’yı 17. yüzyılda Rum Ortodoks bir topluluk kurdu. Yüzyıllar boyunca geçimini çevredeki demir, kurşun ve gümüş madenlerinden sağladı. Bugün Gümüşhane’nin Dumanlı köyü sınırlarındadır.' },
    { id: 'ev', name: 'Tek katlı taş ev', kicker: 'Bir evin içi', at: [-17.6, 36.5], y: 20.8, reach: 4, mark: [-21.8, 21.6, 36.5], source: K2, text: 'Evler taştan ve tek katlıydı. Çatılı bu odada ocak, sedir ve bakır kaplar bir dağ evinin düzenini gösterir. (Evin planı ve eşyaları temsilîdir.)' },
    { id: 'kilise', name: 'Yarısı ayakta', kicker: 'Mahalle kilisesi', at: [32.5, 16], y: 13.83, reach: 7, mark: [41, 16.6, 16], source: K1, text: 'Her mahallenin en az bir kilisesi vardı. Bazısının duvarları hâlâ ayakta, bazısı büyük ölçüde yıkık. Burada tonozun kırık ucu, taşların kemer gibi birbirine yaslanarak nasıl durduğunu gösteriyor. (Kilisenin planı temsilîdir.)' },
    { id: 'koruma', name: 'Kesin korunacak alan', kicker: 'Bugün', at: [19.8, 23], reach: 6, mark: [21.6, 16.4, 27.4], source: K3, text: 'Santa Harabeleri arkeolojik ve doğal sit alanıdır ve "kesin korunacak hassas alan" olarak tescillenmiştir. Kaçak kazılar yapılara zarar vermiştir.' },
    { id: 'mezar', name: 'Çatısı sağlam kilise', kicker: 'Tek nef, tek apsis', at: [13.5, -33.1], y: 17.39, reach: 6, mark: [20.6, 19.6, -33.6], source: K1, text: 'Karşındaki yarım yuvarlak girinti apsis: ayinin yapıldığı yer. Yapı küçük, pencereler dar; kışı uzun bir yaylada ısıyı içeride tutmak gerekirdi. (Plan ve ölçüler temsilîdir.)' },
    { id: 'yedi', name: 'Yedi mahalle', kicker: 'Üç yamaç', at: [-36, -15], reach: 8, mark: [-10, 24, -10], source: K1, text: 'Piştoflu, Binatlı, İşhanlı, Terzili, Çakallı, Zurnacılı ve Sincanlı-Kozlu: yedi mahalle birbirine bakan üç yamaca dağılmıştı. Karşı yamaçtaki kümeler öteki mahallelerdir. (Yerleri ve evlerin sayısı temsilîdir.)' },
    { id: 'cesme', name: 'Çeşme', kicker: '1923', at: [-4.2, -61.6], reach: 5, mark: [-4.5, 23.4, -64.2], source: K1, text: 'Santa’da evler, kiliseler, okullar ve çeşmeler vardı. 1923’teki nüfus mübadelesiyle halk gitti, köy boşaldı. (Çeşmenin biçimi temsilîdir.)' },
    { id: 'sis', name: 'Sisler arasında', kicker: 'Vadi', at: [-41, -91], reach: 8, mark: [-20, 31, -70], source: K4, text: 'Vadi sık sık bulut ve sisle örtülür; ziyaretçiler çoğunlukla ilkbahar ve yazın gelir. (Oyunda sisin kiliseler bulundukça açılması temsilîdir.)' },
  ],
  giris: { kicker: 'Gümüşhane', title: 'Santa Harabeleri', intro: 'Sisli yaylada çatısız evlerin arasından yürü, kiliselere gir, son mahallenin tepesinden vadiye bak.', note: 'Mahallelerin, evlerin ve kiliselerin yeri ile planı temsilîdir.', cta: 'Köye yürü' },
  gorev: 'Boşalmış köyü gez', son: { title: 'Sis geri geliyor', text: 'Yedi mahalle, üç yamaç, yüz yıldır boş evler. Bu vadide en çok duyulan şey artık su ve rüzgâr.', kal: 'Vadide kal' },
  hava: { sis: '#dbe3e0', yakin: 70, uzak: 760, pozlama: 1.05 },
  vadiSisi: { n: 22, x: [-150, 190], y: [24, 62], z: [-210, 60], s: 95 },
  ufuk: { sirt: [[1500, 420, '#93a59b'], [1000, 300, '#7d9384']], taban: -60 },
  insan: [4, 4], ses: { freq: 280, gain: 0.08 },
};
export default yer;
