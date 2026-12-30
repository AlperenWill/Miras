/** Alaçatı: metin ve görünüm. Model: scripts/blender/yerler/alacati.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Köküne Kadar TV: Alaçatı', url: 'https://kokunekadartv.com/alacati-tas-evleri-ruzgari-ve-tarihi' };
const K2 = { title: 'Vikipedi: Alaçatı', url: 'https://tr.wikipedia.org/wiki/Alaçatı' };
const K3 = { title: 'Umart: Alaçatı Pazaryeri Camii restorasyonu', url: 'https://umart.com.tr/projeler/alacati-pazaryeri-camii' };
const K4 = { title: 'Alaçatı Pazaryeri Camii rehberi', url: 'https://alacati-otelleri.com/alacati-gezilecek-yerler/alacati-pazaryeri-camii' };

const yer: Yer = {
  id: 'alacati', ad: 'Alaçatı', accent: '#2f7f9a', arka: '#f3eee4',
  bas: { yaw: -1.62, pitch: 0.04 }, foto: {},
  duraklar: [
    { id: 'sokak', name: 'Çarşı sokağı', kicker: 'Kemalpaşa Caddesi', at: [-38, 10.5], reach: 8, mark: [-34, 2.6, 7.4], source: K2, text: 'Alaçatı’nın en bilinen sokağı. 1525 kayıtlarında buranın adı “Alacaat” diye geçer; bu ad “alaca at” sözünden gelir. 1904’te burada yaklaşık 15.000 kişi yaşıyordu ve hepsi Rum’du. (Kafeler ve evlerin sırası temsilîdir.)' },
    { id: 'cumba', name: 'Taş ev ve cumba', kicker: 'Yerel taş', at: [-14, 10], reach: 8, mark: [-10, 3.6, 5], source: K1, text: 'Evler burada çıkan taşla, birbirine bitişik ve iki katlı yapıldı. Üst kattan sokağa taşan ahşap bölmeye cumba denir; içeride oturan kişi sokağı buradan görür. 1923 mübadelesinden sonra evlere Balkanlardan gelen göçmenler yerleşti.' },
    { id: 'pazar', name: 'Pazar yeri', kicker: 'Otlar ve kuyu', at: [26, -13], reach: 8, mark: [27.5, 2, -17], source: K4, text: 'Cami, çarşı ile pazar yeri arasındaki meydandadır; adı da buradan gelir. Alaçatı otlarıyla da ünlüdür: her bahar burada Ot Festivali yapılır. (Tezgâhlar ve kuyu temsilîdir.)' },
    { id: 'cakil', name: 'Pazaryeri Camii', kicker: 'Çakıl taşından avlu', at: [34.4, -7], reach: 7, mark: [36, 3.4, -7], source: K3, text: 'Bu yapı 1874’te Ayios Konstantinos Kilisesi olarak açıldı, Cumhuriyet’ten sonra camiye çevrildi. Bahçesinde siyah ve beyaz çakıl taşlarıyla yapılmış mozaikler var. Minare sonradan eklendi. (Mozaiğin deseni temsilîdir.)' },
    { id: 'ikon', name: 'İkonostasis', kicker: 'Perdenin ardında', at: [49, -7], reach: 8, mark: [52.4, 3.2, -7], source: K3, text: 'Kiliseden kalan bu resimli duvarın adı ikonostasistir. Namaz kılınırken bir perdeyle ayrılır, ziyaretçiler de görebilir. Yapı 2009–2010’da onarıldı. Aynı çatı altında iki dinin izi durur. (Resimler temsilîdir.)' },
    { id: 'manzara', name: 'Tepeden Alaçatı', kicker: 'Rüzgârın yolu', at: [3.2, -73], reach: 9, mark: [8, 17.2, -69], source: K2, text: 'Tepeden kiremit çatılar ve deniz görünür. Buranın rüzgârı boldur; eskiden değirmen döndürürdü, bugün sörfçüleri ve ufuktaki rüzgâr türbinlerini çalıştırır. (Türbinlerin yeri temsilîdir.)' },
    { id: 'degirmen', name: 'Yel değirmenleri', kicker: '1850’ler', at: [3.4, -84.5], reach: 9, mark: [6.4, 18, -87.4], source: K1, text: 'Tepedeki taş değirmenler 1850’lerden kaldı ve Alaçatı’nın simgesi oldu. Rüzgâr yelkenleri iter, yelkenler de çarkı döndürürdü. (Oyundaki yelkenler ve aralıklar temsilîdir.)' },
    { id: 'tas', name: 'Değirmenin içi', kicker: 'Rüzgârdan una', at: [3.8, -89.7], reach: 4, mark: [3.6, 17.4, -91.4], source: K1, text: 'Yelkenlerin dönüşü ahşap dişlilerle aşağı iner ve üstteki taşı çevirir. Buğday iki taşın arasında ezilip un olur. (İçerideki makine temsilîdir; Ege değirmenlerinin genel çalışma biçimini gösterir.)' },
  ],
  giris: { kicker: 'İzmir · Çeşme', title: 'Alaçatı', intro: 'Taş evli sokaktan meydana yürü, kilise olarak yapılan camiye gir, tepedeki yel değirmenine çık.', note: 'Cami, ikonostasis ve değirmenler kaynaklara göre modellendi. Evlerin cepheleri, kafeler, resimler ve uzaklıklar temsilîdir.', cta: 'Sokağa gir' },
  gorev: 'Alaçatı’nın sekiz durağını gör', son: { title: 'Taş ve rüzgâr', text: 'Alaçatı’nın sokağını, camisini ve değirmenlerini gezdin.', kal: 'Alaçatı’da kal' },
  hava: { sis: '#dfe6e6', yakin: 420, uzak: 4000, pozlama: 1.0 },
  ufuk: { sirt: [[4200, 260, '#9fb0b8']], taban: -8, deniz: [[-1.1, 1.1]] },
  insan: [8, 7], ses: { freq: 480, gain: 0.12 },
};
export default yer;
