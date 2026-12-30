/** Eshab-ı Kehf Külliyesi: metin ve görünüm. Model: scripts/blender/yerler/eshab_i_kehf.py */
import type { Yer } from '../shared/yer/tur';

const KUL = { title: 'Eshab-ı Kehf Külliyesi tanıtım sitesi', url: 'https://ashab-ikehf.com' };
const TAK = { title: 'Taksim Yapı: Eshab-ı Kehf Külliyesi restorasyonu', url: 'https://www.taksimyapi.com.tr/eshab-i-kehf-kulliyesi-restorasyon/' };
const MET = { title: 'ODTÜ açık arşivi: Eshab-ı Kehf Külliyesi makalesi', url: 'https://open.metu.edu.tr/bitstream/handle/11511/51330/187-204.pdf' };
const HAC = { title: 'Hacettepe Üniversitesi yayını: Eshab-ı Kehf Külliyesi', url: 'https://avesis.hacettepe.edu.tr/publication/showdocument/dbf7cb88-ce97-4865-8b46-f5208d85fd2b' };
const HAN = { title: 'The Seljuk Han in Anatolia: Esab-ı Kehf', url: 'http://turkishhan.org/esab-i%20kehf.htm' };

const yer: Yer = {
  id: 'eshab-i-kehf',
  ad: 'Eshab-ı Kehf Külliyesi',
  accent: '#a5673f',
  arka: '#f1ebdf',
  bas: { yaw: 0.12, pitch: 0.05 },
  foto: {},
  duraklar: [
    { id: 'meydan', name: 'Külliye meydanı', kicker: 'Yedi Uyurlar’ın Afşin’deki yeri', at: [3, 30], reach: 7, mark: [0, 7, 6], source: KUL, text: 'Yedi Uyurlar, inançları yüzünden bir mağaraya sığınıp yüzyıllarca uyuyan gençlerin öyküsüdür. Afşin’in 7 kilometre kuzeybatısındaki bu yamaç, öykünün geçtiğine inanılan yerlerden biri. Türkiye’de Selçuk ve Tarsus da aynı öyküyle anılır.' },
    { id: 'tackapi', name: 'Ribatın taç kapısı', kicker: '1215, Nusretüddin Hasan Bey', at: [0, 11.6], y: 2, reach: 5, mark: [0, 6.4, 8.4], source: HAC, text: 'Maraş Emiri Nusretüddin Hasan Bey bu yapıyı 1215 sonunda yaptırdı. Kapının üstünde kat kat inen taş dolgulara mukarnas denir. Yukarıdaki tuğla kat daha yenidir: Dulkadiroğulları döneminde medrese olarak eklendi.' },
    { id: 'cami', name: 'Mağaranın önündeki cami', kicker: 'Kiliseden kalan sütunlar', at: [4.6, -23.4], y: 2, reach: 5, mark: [-3, 4.6, -23.6], source: MET, text: 'Cami, 446’da yapıldığı anlatılan bir kilisenin yerinde duruyor. İçindeki sütunların ve başlıkların bir bölümü o eski yapıdan alınmış; bu yüzden birbirine benzemezler. Mağaraya güney duvarındaki kapıdan geçilir.' },
    { id: 'magara', name: 'Mağara', kicker: 'Tavanı gerçekte 1,10 metre', at: [-13.8, -3.4], y: 2, reach: 5, mark: [-19.6, 2.6, -5], source: MET, text: 'Kayaya oyulu, eğri biçimli bir oda: yanında sade bir mihrap nişi, batısında su var. Tavanı gerçekte ortalama 1,10 metredir, ziyaretçi eğilerek girer. Burada yürüyebilmen için yükselttik.' },
    { id: 'mescit', name: 'Kadınlar Mescidi', kicker: 'Yamaçtaki tek kubbe', at: [-23.6, -14.6], y: 10, reach: 6, mark: [-23, 13, -19], source: HAC, text: 'Yamaçtaki küçük, tek kubbeli yapı 1500’e tarihleniyor ve Şems Hatun’un adıyla anılıyor. Kapısı yalnızca 75 santim eninde; dışarıdan taş basamaklarla çıkılıyor.' },
    { id: 'cardak', name: 'Paşa Çardağı', kicker: 'Altta odalar, üstte mescit', at: [21.2, -22.5], y: 2, reach: 6, mark: [25, 5.4, -22.5], source: TAK, text: 'Caminin doğusundaki iki katlı yapının altında üç oda, üstünde mescit var. 1531’de yapıldı. Külliye böyle büyüdü: Selçuklu’dan sonra Dulkadirliler ve Osmanlılar da birer yapı ekledi.' },
    { id: 'han', name: 'Han', kicker: 'Yolcunun gecelediği yer', at: [0, 71.4], reach: 6, mark: [0, 3, 78], source: HAN, text: 'Ribatın 60 metre güneyindeki han 1230’ların başından. Yaklaşık 28’e 20 metre; küçük bir kapıdan açık avluya, avludan sivri kemerli eyvana geçilir. Ziyarete gelenler burada konaklardı.' },
  ],
  giris: { kicker: 'Kahramanmaraş · Afşin', title: 'Eshab-ı Kehf Külliyesi', intro: 'Yedi Uyurlar’ın mağarası, önündeki cami, taç kapılı ribat ve han.', note: 'Ribat ile hanın ölçüleri yayından alındı. İç düzenler, yamaç ve taş süslemeleri temsilîdir; mağaranın tavanı yürünebilsin diye yükseltildi.', cta: 'Meydana gir' },
  gorev: 'Külliyenin yedi durağını gör',
  son: { title: 'Sekiz yüz yıllık ziyaret', text: 'Meydandan mağaraya, yamaçtaki mescitten hana kadar bütün külliyeyi gezdin.', kal: 'Külliyede kal' },
  hava: { sis: '#e8ecea', yakin: 160, uzak: 1700, pozlama: 1.05 },
  ufuk: { sirt: [[2300, 230, '#aeb1a0'], [2700, 420, '#bfc7c1']], taban: -80 },
  insan: [2, 6],
  ses: { freq: 300, gain: 0.1 },
};
export default yer;
