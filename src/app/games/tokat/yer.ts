/** Tokat Yazmacılar Hanı: metin ve görünüm. Model: scripts/blender/yerler/tokat.py */
import type { Yer } from '../shared/yer/tur';
import YazmaBas from './YazmaBas';

const K1 = { title: 'Tokat360: Yazmacılar Hanı', url: 'https://www.tokat360.com/mekan/turistik-tarihi-yer/han/merkez/yazmacilar-hani-p21' };
const K2 = { title: 'DergiPark: Tokat yazmacılığı ve motifleri', url: 'https://dergipark.org.tr/en/download/article-file/4084582' };
const K3 = { title: 'Haber Kenti: Tokat yazması', url: 'https://www.haberkenti.com/tokat-yazmasi-ihlamur-kaliplarla-kusaktan-kusaga-aktariliyor' };
const K4 = { title: 'Haber Kenti: Tokat yazması ıhlamur kalıplarla kuşaktan kuşağa aktarılıyor', url: 'https://www.haberkenti.com/tokat-yazmasi-ihlamur-kaliplarla-kusaktan-kusaga-aktariliyor' };
const K5 = { title: 'DergiPark: Tokat yazmacılığı üzerine makale', url: 'https://dergipark.org.tr/tr/download/article-file/2091817' };

const yer: Yer = {
  id: 'tokat', ad: 'Tokat Yazmacılar Hanı', accent: '#a8322c', arka: '#ece3d3',
  bas: { yaw: 0, pitch: 0.08 }, foto: {},
  duraklar: [
    { id: 'han', name: 'Yazmacılar Hanı', kicker: '19. yüzyıl', at: [0, 12], reach: 7, mark: [0, 3.3, 0.1], source: K1, text: 'Yazma basanların, boyacıların çalıştığı şehir hanı. Yazıtı yok; 19. yüzyıl Osmanlı yapısı sayılıyor. Giriş kuzey cephenin tam ortasında, iki yanında yuvarlak kemerli dükkânlar var. (Ölçüler temsilîdir.)' },
    { id: 'avlu', name: 'Kuruyan yazmalar', kicker: 'Avlu', at: [-1, -9.4], y: 0.02, reach: 5, mark: [-1, 4.6, -12], source: K1, text: 'Basılan bez boyasını tutsun diye asılıp kurutulurdu. Hanın üstü açık avlusu bu iş için biçilmiş kaftan. (İplerin düzeni temsilîdir.)' },
    { id: 'dukkan', name: 'Yazmacı dükkânı', kicker: 'Dar kumaş, bol renk', at: [4.95, -1.6], y: 0.03, reach: 3, mark: [4.95, 1.4, -4.6], source: K2, text: 'Yazma, elde kalıpla basılmış ince pamuklu bezdir: başörtüsü, bohça, yorgan yüzü olur. Tokat yazmasında koyu kırmızı, lacivert ve siyah zeminler öne çıkar. (Dükkânın içi temsilîdir.)' },
    { id: 'boyalar', name: 'Boyacının çuvalları', kicker: 'Kökten renk', at: [-4.95, -2.2], y: 0.03, reach: 3, mark: [-4.95, 1.0, -4.4], source: K2, text: 'Kök boya kırmızı, cehri sarı, çivit lacivert verirdi. Renkler Tokat’ta bir sanayiydi: 15. yüzyıldan başlayarak kentte pamuklu dokuma ve boyama yaygınlaştı. (Çuvallar temsilîdir.)' },
    { id: 'baski', name: 'Baskı tezgâhı', kicker: 'Karakalem', at: [-3.4, -20.9], y: 0.03, reach: 3.4, mark: [-3.4, 1.0, -22.3], source: K3, etkinlik: YazmaBas, text: 'Önce desenin siyah çizgileri basılır, buna karakalem denir. Kalıp boyalı keçeye bastırılır, beze oturtulur, yumrukla vurulur. Tezgâhtaki yazma yarım: sıradaki kalıbın yeri belli.' },
    { id: 'ihlamur', name: 'Ihlamur kalıplar', kicker: 'Kalıp', at: [5.2, -20.9], y: 0.03, reach: 3, mark: [5.2, 1.0, -22.3], source: K4, text: 'Kalıplar genellikle ıhlamur ağacından oyulur: yumuşaktır, kolay oyulur ve boyayı iyi tutar. Ağaç kesildikten sonra yaklaşık bir yıl kurutulur; bir kalıbın oyulması günler sürebilir.' },
    { id: 'boya', name: 'Taş boya havuzları', kicker: 'Üst kat', at: [-2.4, -22.6], y: 3.7, reach: 3, mark: [-2.7, 4.4, -23.9], source: K1, text: 'Üst kattaki odalarda taştan boya havuzları bulunur. Ağır taş tekneleri yukarıda tutmak kolay iş değil; ama boya burada, kurutma revağının hemen yanındaydı. (Havuzların biçimi temsilîdir.)' },
    { id: 'kalem', name: 'Elvan', kicker: 'Çok renkli', at: [2.3, -21.4], y: 3.7, reach: 3, mark: [2.3, 4.4, -22.9], source: K1, text: 'Karakalem yazma siyah beyazdır. Çizgilerin arası renklerle doldurulunca elvan olur. Sol masada karakalem, sağ masada aynı desenin elvan hâli duruyor.' },
    { id: 'motif', name: 'Bitkisel motifler', kicker: 'Desen', at: [2.3, -3.4], y: 3.7, reach: 3, mark: [0.2, 5.2, -3.0], source: K5, text: 'Tokat yazmalarında doğadan esinlenen bitkisel motifler öne çıkar. Anlatılana göre her ilçenin kendine özgü desenleri vardır.' },
    { id: 'kale', name: 'Tokat Kalesi', kicker: 'Revaktan bakış', at: [4, -18.4], y: 3.7, reach: 6, mark: [-30, 60, -150], source: K1, text: 'Çatının üstünde sarp bir kayalık ve yıkık surlar görünür: Tokat Kalesi. Kent bu kayanın eteğine yaslanır, han da onun gölgesinde çalışırdı. (Kalenin uzaklığı ve surları temsilîdir.)' },
  ],
  giris: { kicker: 'Tokat', title: 'Yazmacılar Hanı', intro: 'Hana gir, kalıbın oyulmasından yazmanın kurumasına kadar bütün işi izle.', note: 'Odaların kullanımı, donanım, desenler ve çevre temsilîdir. Han restore edildi; 2019’dan beri otel olarak kullanılıyor.', cta: 'Hana gir' },
  gorev: 'Bir yazmanın yolculuğunu izle', son: { title: 'Yazma kurudu', text: 'Ihlamur kalıp, siyah çizgi, sonra renk. İpte sallanan her bez elden geçti.', kal: 'Handa kal' },
  hava: { sis: '#ebe4d6', yakin: 190, uzak: 2300, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 420, '#a7a182'], [1500, 260, '#9a9470']], taban: -8 },
  insan: [6, 5], ses: { freq: 320, gain: 0.08 },
};
export default yer;
