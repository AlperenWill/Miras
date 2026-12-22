/** Manazan Mağaraları: metin ve görünüm. Model: scripts/blender/yerler/manazan.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Anadolu Ajansı: Taşkale ve Manazan', url: 'https://www.aa.com.tr/tr/kultur/tarihi-taskale-tahil-ambarlari-ve-manazan-magaralari-ziyaretcilerin-ilgisini-cekiyor/2749930' };
const K2 = { title: 'KÜRE Ansiklopedi: Manazan Mağaraları', url: 'https://kureansiklopedi.com/tr/detay/manazan-magaralari-2eed8' };

const yer: Yer = {
  id: 'manazan', ad: 'Manazan Mağaraları', accent: '#9a7440', arka: '#ece4d3',
  bas: { yaw: 0.22, pitch: 0.12 }, foto: {},
  duraklar: [
    { id: 'yamac', name: 'Beş katlı yamaç', kicker: 'Taşkale', at: [3, 20], reach: 6, mark: [0, 9, 0], source: K1, text: 'Bu yamaç doğal bir mağara değil. Yumuşak, killi kireçtaşına insan eliyle beş kat oyulmuş. Yerleşimin 6–7. yüzyıllarda, Bizans döneminde yapıldığı düşünülüyor.' },
    { id: 'giris', name: 'Oyma koridor', kicker: 'Birinci kat', at: [0, -3.4], y: 0, reach: 4, mark: [0, 1.4, -1.2], source: K2, text: 'Odalar birbirine galeriler ve koridorlarla bağlanır. Işık yalnız yamaca açılan deliklerden girer. (Bu gezideki kat planı, oda ölçüleri ve merdivenler temsilîdir.)' },
    { id: 'kumkale', name: 'Kum kale', kicker: 'Birinci kat', at: [-8.4, -8], y: 0, reach: 4, mark: [-9.4, 0.8, -9.6], source: K2, text: 'Katların halk arasında adları var. Biri kum kale. Kaya burada elle ufalanacak kadar yumuşak; oyulması da kumla dolması da bundan kolay.' },
    { id: 'kuyu', name: 'Yukarı çıkış', kicker: 'Katlar arası', at: [14.8, -3.4], y: 0, reach: 4, mark: [14.8, 2.4, -8], source: K2, text: 'Katlar arasında kaya içinden çıkılır. Dışarıdan merdiven görünmez; bu da saklanmak isteyenler için iyi bir korumadır. (Basamaklar yürüyebilmen için eklendi.)' },
    { id: 'meydan', name: 'At meydanı', kicker: 'İkinci kat', at: [0, -10], y: 4.6, reach: 5, mark: [3, 6.2, -13], source: K2, text: 'Adı at meydanı olan geniş mekân. Duvardaki yemlikler ve bağlama halkaları adından yola çıkılarak yapılmış bir canlandırmadır.' },
    { id: 'oluler', name: 'Ölüler meydanı', kicker: 'Üçüncü kat', at: [5, -7.2], y: 9.2, reach: 5, mark: [5, 11, -13.3], source: K2, text: 'Mezarların bulunduğu bölüm. Mağaranın kuru ve değişmeyen havası, organik kalıntıların çürümeden kalmasını sağlamış. (Mezar nişlerinin yeri temsilîdir.)' },
    { id: 'pencere', name: 'Vadiye bakan delik', kicker: 'Üçüncü kat', at: [-2.8, -3.2], y: 9.2, reach: 4, mark: [-2.8, 10.6, 0], source: K2, text: 'Aşağıda geldiğin yol var. Buradan yaklaşan herkes görünür. Mağaralar hem ibadet hem saklanma yeri olarak kullanılmış.' },
  ],
  giris: { kicker: 'Karaman · Taşkale', title: 'Manazan Mağaraları', intro: 'Yamaçtaki kapıdan gir, kayanın içinden kat kat yukarı çık.', note: 'Beş kat ve kat adları kaynaktan alındı. Oda planı, ölçüler ve merdivenler temsilîdir. Üst iki kata çıkılmaz.', cta: 'Yamaca yürü' },
  gorev: 'Ölüler meydanına kadar çık', son: { title: 'Yamacın içinden geçtin', text: 'Taş yumuşaktı, sabır uzundu. Beş kat böyle oyuldu.', kal: 'Mağarada kal' },
  hava: { sis: '#e6e0d0', yakin: 160, uzak: 1800, pozlama: 1.05 },
  ufuk: { sirt: [[2000, 210, '#b0a184']], taban: -3 },
  insan: [4, 5], ses: { freq: 150, gain: 0.07 },
};
export default yer;
