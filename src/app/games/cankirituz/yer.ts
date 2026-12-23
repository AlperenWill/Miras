/** Çankırı Tuz Mağarası: metin ve görünüm. Model: scripts/blender/yerler/cankiri_tuz_magarasi.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Vikipedi: Tuz Mağarası', url: 'https://tr.wikipedia.org/wiki/Tuz_Ma%C4%9Faras%C4%B1' };
const K2 = { title: 'Milliyet / AA: Yer Altı Tuz Şehri', url: 'https://www.milliyet.com.tr/gundem/yerin-150-metre-altinda-essiz-deneyim-sanki-200-yil-geriye-gitmis-gibi-oldum-7227281' };

const yer: Yer = {
  id: 'cankiri-tuz-magarasi', ad: 'Çankırı Tuz Mağarası', accent: '#b4693a', arka: '#e9e4da',
  bas: { yaw: 0.16, pitch: 0.04 }, foto: {},
  duraklar: [
    { id: 'giris', name: 'Yer Altı Tuz Şehri', kicker: 'Balıbağı', at: [0, 5], reach: 6, mark: [0, 4, 0], source: K1, text: 'Bu kapının arkasında doğal bir mağara yok; tuz çıkarırken insanların açtığı galeriler var. Yatağın Hititler zamanından beri işletildiği tahmin ediliyor.' },
    { id: 'tunel', name: 'Tuz duvarları', kicker: 'Giriş tüneli', at: [0, -20], y: 0, reach: 6, mark: [-3.8, 2.6, -20], source: K1, text: 'Duvardaki koyu ve açık çizgiler tuz katmanları. Kaya tuzu, milyonlarca yıl önce çökelen tabakaların arasında kalmış. Buradaki tuz tabakasının kalınlığı 200–300 metreyi buluyor.' },
    { id: 'araba', name: 'At arabası', kicker: 'Eski taşımacılık', at: [-12, -49.8], y: 0, reach: 5, mark: [-14, 1.4, -51.6], source: K1, text: 'Tuz bir zamanlar at ve eşek arabalarıyla dışarı taşınırdı. (Araba ve atın biçimi temsilîdir; at burada tuzdan bir heykel olarak yapıldı.)' },
    { id: 'esek', name: 'Tuzda korunmuş eşek', kicker: 'Camekân', at: [13, -49.2], y: 0, reach: 5, mark: [13, 1.3, -51.4], source: K1, text: 'Yaklaşık 200 yıl önce tuz yatağına düşen bir eşeğin bedeni bozulmadan kalmış. Müzeye götürülünce bozulmaya başlamış, yeniden buraya getirilmiş. Tuzlu ortamda bakteri yaşayamadığı için çürüme olmuyor.' },
    { id: 'ocak', name: 'Ocak ve topuklar', kicker: 'Kazı yüzü', at: [-28, -90], y: 0, reach: 6, mark: [-29, 1.4, -97], source: K2, text: 'Tuz kesilirken arada kalın ayaklar bırakılır; tavanı onlar taşır. Gördüğün geniş odalar böyle açılır. (Galeri planı temsilîdir; gerçek alan yaklaşık 18.000 metrekaredir.)' },
    { id: 'heykel', name: 'Tuzdan heykeller', kicker: 'Heykel galerisi', at: [0, -77], y: 0, reach: 7, mark: [-9.5, 1.8, -78.6], source: K2, text: 'Galerilerde kaya tuzundan yapılmış heykeller sergileniyor. Aşağıda sıcaklık yaz kış 13–15 derece arasında kalır. (Buradaki heykeller temsilîdir.)' },
    { id: 'kafe', name: 'Tuz Kafe', kicker: 'Yerin 150 metre altında', at: [0, -107.6], y: 0, reach: 6, mark: [-1.6, 1.4, -110.6], source: K2, text: 'Tezgâhta Türk kahvesi kızgın tuz taneleri üstünde pişiyor. Otur, soluklan; dönüş yolu uzun.' },
  ],
  giris: { kicker: 'Çankırı · Balıbağı', title: 'Yer Altı Tuz Şehri', intro: 'Tünelden gir, tuz galerilerini gez, en dipteki kafeye ulaş.', note: 'Derinlik, alan, sıcaklık, eşek ve kafe kaynaklardan alındı. Galeri planı, ölçüler ve heykeller temsilîdir.', cta: 'Tünele yürü' },
  gorev: 'Tuz Kafe’ye ulaş', son: { title: 'Yerin altında bir şehir', text: 'Binlerce yıl tuz çıkarıldı. Geriye odalar, sokaklar ve sessizlik kaldı.', kal: 'Mağarada kal' },
  hava: { sis: '#e2ddd2', yakin: 160, uzak: 1800, pozlama: 1.05 },
  ufuk: { sirt: [[2000, 200, '#b3a88c']], taban: -3 },
  insan: [7, 7], ses: { freq: 110, gain: 0.08 },
};
export default yer;
