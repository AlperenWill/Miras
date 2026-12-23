/** Kültepe – Kaniş: metin ve görünüm. Model: scripts/blender/yerler/kultepe.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Arkeo-TR: Assur Ticaret Kolonileri Çağı’nda Kültepe', url: 'https://www.arkeo-tr.com/assur-ticaret-kolonileri-caginda-kultepe.html' };
const K2 = { title: 'NTV: 77 yıldır kazılıyor, sarayın altından saray çıktı', url: 'https://www.ntv.com.tr/galeri/yerel-haberler/77-yildir-kaziliyor-sarayin-altindan-saray-cikti-1702466' };

const yer: Yer = {
  id: 'kultepe', ad: 'Kültepe – Kaniş', accent: '#96622f', arka: '#efe6d6',
  bas: { yaw: 0.06, pitch: 0.06 }, foto: {},
  duraklar: [
    { id: 'karum', name: 'Tüccar mahallesi', kicker: 'Karum', at: [0, 24], reach: 6, mark: [-6, 1.2, 17], source: K1, text: 'Burası tüccarların mahallesiydi. Assur’dan gelenlerle yerli halk taş döşeli sokakların iki yanında, yan yana yaşıyordu. Gördüğün alçak taş sıraları evlerin temelleri. (Ev planları temsilîdir.)' },
    { id: 'ev', name: 'Tüccarın evi', kicker: 'Canlandırma', at: [6.4, 6.2], y: 0.02, reach: 3.2, mark: [10.6, 1.2, 5.1], source: K1, text: 'Kaniş, Anadolu ile Mezopotamya arasındaki ticaretin merkeziydi. Alışverişin en önemli malları kalay, bakır ve dokumaydı. Tezgâhta terazi, yanında kumaş balyaları duruyor. (Ev ve eşyalar temsilîdir.)' },
    { id: 'arsiv', name: 'Kil arşiv', kicker: 'Tabletler', at: [12.3, 0.9], y: 0.02, reach: 3, mark: [14.2, 1.4, 0.9], source: K1, text: 'Tüccarlar işlerini çivi yazısıyla kil tabletlere yazdı. Kültepe tabletleri yalnız ticareti değil, hukuk belgelerini de içerir. (Duvardaki büyük tablet bir örnektir, üzerindeki işaretler okunur metin değildir.)' },
    { id: 'dam', name: 'Damdan bakış', kicker: 'Aşağı kent ve höyük', at: [7, 3], y: 3.05, reach: 4, mark: [0, 14, -60], source: K1, text: 'Aşağıda tüccar mahallesi, karşıda krallığın yönetildiği höyük. Uzakta karlı Erciyes yükselir; kentin kurulduğu ova onun eteğindedir. (Uzaklıklar oyun için kısaltıldı.)' },
    { id: 'kazi', name: 'Üst üste kentler', kicker: 'Kazı katları', at: [-24, 12.4], reach: 5, mark: [-30, -0.6, 9], source: K1, text: 'Kazıda toprak kat kat inilir; her renk değişimi başka bir dönemi gösterebilir. Ticaret kolonileri çağı burada II ve Ib adı verilen iki kent katıyla bilinir. (Çukur ve katman renkleri temsilîdir.)' },
    { id: 'hoyuk', name: 'Yukarı kent', kicker: 'Höyüğün üstü', at: [0, -58.5], reach: 5, mark: [0, 12.6, -64], source: K1, text: 'Kentin eski adı Kaniş ya da Neşa’ydı. Kaniş Krallığı buradan yönetiliyordu. Aşağıdaki mahalle milattan önce yaklaşık 1950 ile 1740 arasında gelişti.' },
    { id: 'saray', name: 'Warşama Sarayı', kicker: 'Yaklaşık 100 × 110 metre', at: [-15, -74], y: 11, reach: 7, mark: [-27, 11.9, -63], source: K2, text: 'Kazı başkanının verdiği ölçüye göre saray yaklaşık 100 × 110 metreydi. Odalar geniş bir avlunun çevresinde diziliyor. (Burada küçültüldü; oda düzeni temsilîdir.)' },
  ],
  giris: { kicker: 'Kayseri · Kocasinan', title: 'Kültepe – Kaniş', intro: 'Dört bin yıl önceki tüccar mahallesinde yürü, bir eve gir, tabletlere bak, sonra höyüğe çık.', note: 'Sokak, ev ve saray planları temsilîdir. Saray küçültüldü, höyük ile aşağı kentin arası kısaltıldı.', cta: 'Mahalleye gir' },
  gorev: 'Tüccarların izini bul', son: { title: 'Kent tamam', text: 'Bakır, kalay, kumaş ve kil üstünde satır satır yazı. Bir ticaret kentinin günlük hayatı bugün hâlâ okunuyor.', kal: 'Höyükte kal' },
  hava: { sis: '#e3e6e4', yakin: 240, uzak: 2600, pozlama: 1 },
  ufuk: { sirt: [[2700, 150, '#b2ab92']], taban: -2 },
  insan: [4, 7], ses: { freq: 150, gain: 0.03 },
};
export default yer;
