/** Karatay Medresesi: metin ve görünüm. Model: scripts/blender/yerler/karatay.py */
import type { Yer } from '../shared/yer/tur';
import { FOTO } from './foto';

const TDV = { title: 'TDV İslâm Ansiklopedisi: Karatay Medresesi', url: 'https://islamansiklopedisi.org.tr/karatay-medresesi' };
const KP = { title: 'Kültür Portalı: Karatay Medresesi (Çini Eserler Müzesi)', url: 'https://kulturportali.gov.tr/turkiye/konya/gezilecekyer/karatay-medresesi-cini-eserler-muzesi' };

const yer: Yer = {
  id: 'karatay', ad: 'Karatay Medresesi', accent: '#17707c', arka: '#dfe8e8',
  bas: { yaw: 0, pitch: 0.08 }, foto: FOTO,
  duraklar: [
    { id: 'kapi', name: 'Taç kapı', kicker: 'Gri ve beyaz mermer', at: [-4.8, 20.5], reach: 4, mark: [-4.8, 6.5, 17.7], source: TDV, text: 'Kapı cephenin ortasında değil, köşesine yakındır. İki renkli iri düğümler sivri kemeri sarar; üstteki kuşak 1251 tarihini ve Celâleddin Karatay’ın adını verir. Mukarnaslı niş yukarıda düz bir çizgiyle kesilir. Desenler burada sadeleştirildi.' },
    { id: 'giris', name: 'Üstü açık giriş', kicker: 'Kaybolmuş bir kubbe', at: [-4.8, 11], reach: 2.8, mark: [-4.8, 4.3, 5.6], source: TDV, text: 'Bugün bahçe gibi duran bu 7,60 metrelik kare, bir zamanlar kubbeyle örtülüydü. Bunu duvarın üstünde kalan üçgen geçişlerden anlıyoruz.' },
    { id: 'kubbe', name: 'Yıldızlı kubbe', kicker: 'Çiniden gökyüzü', at: [2.4, 1], reach: 3, mark: [0, 3.2, 0], source: TDV, text: 'Başını kaldır. Yirmi dört kollu yıldızlar birbirine düğümlenerek tepedeki açıklığa tırmanır. Firuze ve lacivert çiniler, beyaz alçı şeritlerle ayrılır. Açıklığın tam altında havuz durur; bu yüzden yapıya rasathane diyenler olmuştur, ama bu kesinleşmiş değildir.' },
    { id: 'eyvan', name: 'Baş eyvan', kicker: 'Ders yeri', at: [0, -9], reach: 2.8, mark: [0, 3.9, -13], source: TDV, text: 'Batıdaki bu büyük kemerli bölüm orta mekâna açılır. Medresede ders, böyle bir eyvanda halka olmuş öğrencilerle yapılırdı. Duvarların altını firuze çiniler, kemeri mozaik çini kaplar.' },
    { id: 'turbe', name: 'Karatay’ın türbesi', kicker: 'Kurucunun odası', at: [-10, -8.6], reach: 2.6, mark: [-10.2, 1.5, -9.8], source: TDV, text: 'Eyvanın solundaki odada medreseyi yaptıran Celâleddin Karatay’ın sandukası vardır. Sultan II. İzzeddin Keykâvus döneminin devlet adamıydı. Sandukaların biçimi ve sayısı burada temsilîdir.' },
    { id: 'cini', name: 'Kubadabad çinileri', kicker: 'Yıldız ve haç', at: [11.6, 3], reach: 3, mark: [12.9, 1.9, 4.4], source: KP, text: 'Medrese 1950’lerden beri çini müzesidir. En ünlü parçalar, Beyşehir kıyısındaki Kubadabad Sarayı’ndan gelen yıldız ve haç biçimli karolardır; üstlerinde kuşlar, balıklar ve insanlar görülür. Duvardaki panolar bu geleneği anlatan çizimlerdir, eserlerin kopyası değildir.' },
    { id: 'guney', name: 'Yan salon', kicker: 'Öğrenci odalarından müzeye', at: [-11.6, 3], reach: 3, mark: [-10.2, 1.5, 1.5], source: TDV, text: 'Orta mekânın iki yanındaki tonozlu bölümlerin ilk düzeni bozulmuştur; kapıların bir kısmı sonradan örülüp nişe çevrilmiştir. Bugün burada seramik ve cam eserler sergilenir. Vitrinlerdeki parçalar temsilîdir.' },
  ],
  giris: { kicker: 'Konya · Karatay · 1251', title: 'Karatay Medresesi', intro: 'Alâeddin Tepesi’nin eteğinde, dışı sessiz, içi yıldızlı bir okul. Taç kapıdan geç, havuzun başına gel ve yukarı bak.', note: 'Orta mekân (12 × 12,10 m) ve giriş bölümü (7,60 × 7,60 m) TDV İslâm Ansiklopedisi’ndeki ölçülerledir. Yükseklikler, yan odalar, çini desenleri ve vitrindeki eserler sadeleştirilmiş bir canlandırmadır.', cta: 'Yürümeye başla' },
  gorev: 'Medresenin izlerini bul', son: { title: 'Medreseyi gezdin', text: 'Kaybolmuş bir kubbenin izinden, sekiz yüzyıldır yerinde duran bir gökyüzüne yürüdün.', kal: 'Gezmeye devam et' },
  hava: { sis: '#dfe5e8', yakin: 130, uzak: 1200, pozlama: 1.12 },
  ufuk: { sirt: [[1900, 210, '#bcc3c6'], [1350, 120, '#aeb2a8']], taban: -20 },
  insan: [6, 4], ses: { freq: 540, gain: 0.04 },
};
export default yer;
