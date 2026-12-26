/** Dara: metin ve görünüm. Model: scripts/blender/yerler/dara.py */
import type { Yer } from '../shared/yer/tur';
import { yapboz } from '../shared/yer/yapboz';

const VAL = { title: 'Mardin Valiliği: Dara Antik Kenti', url: 'https://www.mardin.gov.tr/dara-antik-kenti' };
const MUZ = { title: 'Türkiye Müzeleri: Mardin Dara Örenyeri', url: 'https://www.turkishmuseums.com/museum/detail/22330-mardin-dara-orenyeri/22330/1' };
const MAK = { title: 'DergiPark: Dara kazıları ve Büyük Galerili Mezar', url: 'https://dergipark.org.tr/en/download/article-file/3034420' };

const yer: Yer = {
  id: 'dara', ad: 'Dara', accent: '#b0713a', arka: '#f0e3cb',
  bas: { yaw: 0.06, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'nekropol', name: 'Taş ocağından mezarlığa', kicker: 'Nekropol', at: [1.6, 16], reach: 6, mark: [-8, 5, -5], source: MUZ, text: 'Önce kentin taşı buradan kesildi; geride kalan dik kaya yüzleri sonra mezarlığa dönüştü. Kayaya oyulmuş mezar odaları, lahitler ve basit sandık mezarlar yan yanadır. Kaya mezarları 6.–8. yüzyıla tarihlenir. (Mezar ağızlarının sırası temsilîdir.)' },
    { id: 'mezar', name: 'Kemerli mezar odası', kicker: 'Kaya mezarı', at: [-17, -8.6], y: 0, reach: 3.5, mark: [-17, 1.4, -11.4], source: MUZ, text: 'Küçük bir kapı, içeride üç yanda kemerli nişler: ölüler bu nişlerdeki teknelere yatırılırdı. Böyle odalar aile mezarı olarak kullanılmış olabilir. (Odanın ölçüsü ve haçlar temsilîdir.)' },
    { id: 'galeri', name: 'Büyük Galerili Mezar', kicker: 'Üç kat kaya', at: [-1.2, -10.6], y: 0, reach: 4, mark: [1.2, 1, -14], source: VAL, text: 'Orta kat 8,60 × 11,17 metredir; duvarlarında kemerli mezar nişleri açılır. Tabanın altında bir kat daha vardır. 2009 kazısında o katta yüzlerce insana ait kemik bulundu; dirilecekleri günü beklemeleri için burada toplandıkları düşünülüyor. (Tabandaki açıklık ve kemiklerin görünüşü temsilîdir.)' },
    { id: 'ust', name: 'Üst galeri', kicker: 'Balkon', at: [0, -18.4], y: 3.3, reach: 5, mark: [-5.9, 6.6, -14.2], source: MAK, text: 'Kayaya oyulmuş merdiven, üç yanı dolaşan bu galeriye çıkar. Yerden 3,30 metre yüksektesin. Tavandaki baca içeriye ışık ve hava verirdi. (Merdivenin biçimi ve bacanın yeri temsilîdir.)' },
    { id: 'kabartma', name: 'Kemiklerin dirildiği kapı', kicker: 'Hezekiel kabartması', at: [-7.2, 3.4], reach: 4, mark: [-4.6, 6.6, -5.2], source: MAK, etkinlik: yapboz({ resim: 'dara/ezekiel.webp', kol: 4, sat: 2, oran: 2.25, soru: 'Kabartmayı onar: iki parçaya sırayla dokun, yer değiştirsinler', son: 'Kemikler dirildi' }), text: 'Asıl kapının üstünde peygamber Hezekiel’in görüsü işlenmiştir: bir kemik yığını, ayağa kalkan insanlar, can veren kanatlı soluk ve gökten uzanan Tanrı eli. Mezarlık için seçilmiş bir umut sahnesi. Tarihi tartışmalıdır: 6. yüzyılın başı da sonu da önerilir. (Kapının kemerini gerçek kayanın taramasında görüyorsun; bulmacadaki kabartma elle yeniden çizildi.)' },
    { id: 'cadde', name: 'Agora caddesi', kicker: 'Kent merkezi', at: [54.6, 13], y: 0.1, reach: 6, mark: [51.6, 2.6, 8], source: MAK, text: 'İmparator Anastasius, Sasani sınırındaki köyü 503–507 arasında surlarla çevrili bir garnizon kentine dönüştürdü. İri taş döşeli cadde yaklaşık 5,5 metre genişliktedir; batısında revak ve dükkânlar, doğusunda dere vardır. (Dükkânların düzeni temsilîdir.)' },
    { id: 'kopru', name: 'Üç kemerli köprü', kicker: 'Dere', at: [66, 7.5], y: 0.8, reach: 5, mark: [66, 1.6, 11], source: MAK, text: 'Kentin içinden geçen derenin üstünde dört köprü vardı. En güneydeki üç kemeriyle ayakta kaldı. Derenin surdan girip çıktığı yerler, düşman geçmesin diye çift sıra demir parmaklıkla kapatılmıştı. (Köprünün ölçüleri temsilîdir.)' },
    { id: 'sarnic', name: '“Zindan”', kicker: 'Yer altı sarnıcı', at: [51, -36], y: -11, reach: 7, mark: [50, -8, -40], source: VAL, text: 'Halkın “zindan” dediği bu dev mekânın sarnıç olduğu düşünülür; üstünde bugün de bir ev durur. Kuşatmaya hazır bir kentte su, sur kadar önemliydi. Kentin başka yerindeki on bölmeli büyük su deposu 4 kilometre öteden gelen suyla dolardı. (Paye ve kemer sayısı temsilîdir.)' },
  ],
  giris: { kicker: 'Mardin · Artuklu', title: 'Dara', intro: 'Kaya mezarlarını gez, galeriye tırman, taş caddeden geç, yerin 11 metre altına in.', note: 'Bilgiler kazı makalesinden ve resmî sayfalardan alındı. Nekropolün kaya cephesi, Sidar Alışık’ın (sidarall) üç boyutlu taramasıdır (Sketchfab, CC BY 4.0), oyuna uyarlandı; ölçeği tahminîdir. Mezarların içi, sarnıcın düzeni ve kabartmanın çizimi temsilîdir; uzaklıklar kısaltıldı.', cta: 'Nekropole yürü' },
  gorev: 'Kentin sekiz durağını gör', son: { title: 'Sınırdaki taş kent', text: 'Doğu Roma ile Sasani orduları bu ovada çarpıştı. Kaya, mezar ve su kaldı.', kal: 'Kentte kal' },
  hava: { sis: '#eee0c6', yakin: 160, uzak: 2000, pozlama: 0.92 },
  ufuk: { sirt: [[2200, 170, '#b19f7f']], taban: -14 },
  insan: [6, 6], ses: { freq: 215, gain: 0.05 },
};
export default yer;
