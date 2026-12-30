/** Bodrum Kalesi: metin ve görünüm. Model: scripts/blender/yerler/bodrum_kalesi.py */
import type { Yer } from '../shared/yer/tur';

const K1 = { title: 'Kültür Portalı: Bodrum Kalesi', url: 'https://www.kulturportali.gov.tr/turkiye/mugla/gezilecekyer/bodrum-kalesi' };
const K2 = { title: 'Vikipedi: Bodrum Kalesi', url: 'https://tr.wikipedia.org/wiki/Bodrum_Kalesi' };
const K3 = { title: 'Muğla İl Kültür ve Turizm Müdürlüğü', url: 'https://mugla.ktb.gov.tr/TR-296867/bodrum-kalesi.html' };
const K4 = { title: 'Müze: Bodrum Sualtı Arkeoloji Müzesi', url: 'https://muze.gov.tr/muze-detay?SectionId=BSA01&DistId=BSA' };

const yer: Yer = {
  id: 'bodrum-kalesi', ad: 'Bodrum Kalesi', accent: '#2f6f8f', arka: '#e6edee',
  bas: { yaw: 0.16, pitch: 0.05 }, foto: {},
  duraklar: [
    { id: 'kapi', name: 'Kale kapısı', kicker: 'İki liman arasında', at: [-35.5, -78], y: 8, reach: 7, mark: [-35.4, 12, -69], source: K2, text: 'Kale, iki limanın arasındaki kayalık burunda durur. Yaklaşık 180 × 185 metredir. St. Jean şövalyeleri 1400’lerin başında yapmaya başladı. Eskiden iç kaleye yedi kapıdan geçilerek varılırdı.' },
    { id: 'mausoleion', name: 'Mausoleion taşları', kicker: 'Duvara giren anıt', at: [-48, -34.5], y: 9, reach: 6, mark: [-49.4, 11.4, -30.4], source: K1, text: 'Şövalyeler, Dünyanın Yedi Harikası’ndan biri olan Mausoleion’un taşlarını kalede kullandı. Kabartma parçaları da duvarlara yerleştirildi; çoğu bugün Londra’dadır. (Bu kabartma temsilîdir.)' },
    { id: 'sapel', name: 'Şapel ve cami', kicker: 'Aynı yapı, iki dönem', at: [-45, -2], y: 9, reach: 7, mark: [-47.6, 12.4, -2], source: K2, text: 'Şövalyelerin şapeli, 1523’te kale Osmanlı’ya geçince Süleymaniye Camii oldu ve bir minare eklendi. İçeride batık bir ticaret gemisinin kıçı gerçek boyda gösterilir. (Gemi modeli temsilîdir.)' },
    { id: 'amfora', name: 'Amforalar', kicker: 'Antik çağın kabı', at: [-62.5, 32], y: 9, reach: 6, mark: [-65.6, 10.6, 32], source: K4, text: 'Amfora iki kulplu, sivri dipli bir taşıma kabıdır. Şarap, zeytinyağı ve balık sosu bununla taşınırdı. Sivri dibi, kapların gemide iç içe dizilmesini sağlardı. Biçimi, nereden geldiğini söyler.' },
    { id: 'yilan', name: 'Yılanlı Kule', kicker: 'Kapının üstündeki işaret', at: [-52, 62], y: 9, reach: 7, mark: [-55.6, 12.4, 63.4], source: K3, text: 'Bu kule kapısının üstündeki yılan kabartmasıyla anılır. Kulenin hasta bakım yeri olarak kullanıldığı anlatılır. Yılan, eski çağlardan beri hekimliğin de işaretidir. (Kabartmanın çizimi temsilîdir.)' },
    { id: 'batik', name: 'Batık salonu', kicker: '3.300 yıllık yük', at: [1, 56], y: 9, reach: 8, mark: [9, 11.2, 58.6], source: K4, text: 'Uluburun batığı MÖ 14. yüzyıldan kalmadır. Gemi bakır külçe, cam ve kap taşıyordu. Öküz derisi biçimli yeşil külçelere dikkat et. Salon, geminin deniz dibindeki hâlini anlatır; düzen temsilîdir.' },
    { id: 'ingiliz', name: 'İngiliz Kulesi', kicker: 'Şövalye salonu', at: [58.4, 60], y: 9, reach: 7, mark: [62.6, 10.8, 60], source: K2, text: 'Kalede Fransız, İtalyan, Alman, İngiliz ve İspanyol kuleleri vardır. Her birini o ülkenin şövalyeleri korurdu. Uzun masa, bayraklar ve zırhlar o günleri canlandırır. (Eşyalar temsilîdir.)' },
    { id: 'fransiz', name: 'Fransız Kulesi', kicker: '47,5 metre', at: [8, 3.6], y: 21, reach: 7, mark: [8, 23.8, 0.6], source: K1, text: 'Kalenin en yüksek yeridir: tepesi deniz düzeyinden 47,5 metre yukarıdadır. Yanında İtalyan Kulesi durur. Duvarlardaki kalkan biçimli taşlar, kale komutanlarının armalarıdır. (Armaların deseni temsilîdir.)' },
    { id: 'liman', name: 'İki liman', kicker: 'Kente bakış', at: [-18, -33], y: 21, reach: 6, mark: [-20, 22.6, -38], source: K1, text: 'Solda ve sağda birer liman, karşıda beyaz evleriyle Bodrum görünür. Kentin eski adı Halikarnassos’tur. Tarihçi Herodotos burada doğdu. Kale 1895’ten sonra bir süre hapishane oldu; bugün müzedir.' },
  ],
  giris: { kicker: 'Muğla · Bodrum', title: 'Bodrum Kalesi', intro: 'Şövalyelerin kalesine gir, batık gemileri gör, kulelerin arasından iki limana bak.', note: 'Kalenin büyüklüğü ve kule adları kaynaklara göredir. Surların çizgisi, salonların yeri, içindeki eserler ve kent temsilîdir.', cta: 'Kaleye çık' },
  gorev: 'Kalenin dokuz durağını gör', son: { title: 'Denizin müzesi', text: 'Kapıdan kuleye çıktın, denizin sakladığı yükleri gördün.', kal: 'Kalede kal' },
  hava: { sis: '#dcebf0', yakin: 420, uzak: 3600, pozlama: 1 },
  ufuk: { sirt: [[3700, 260, '#8fb0bd']], taban: -4, deniz: [[-1.7, 1.7]] },
  insan: [7, 7], ses: { freq: 420, gain: 0.13 },
};
export default yer;
